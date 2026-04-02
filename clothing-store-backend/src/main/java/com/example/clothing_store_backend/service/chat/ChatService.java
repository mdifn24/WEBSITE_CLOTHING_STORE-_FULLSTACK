package com.example.clothing_store_backend.service.chat;

import com.example.clothing_store_backend.dto.request.chat.ChatMessageRequest;
import com.example.clothing_store_backend.dto.response.NotificationResponse;
import com.example.clothing_store_backend.entity.chat.ChatMessage;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.repository.chat.ChatMessageRepository;
import com.example.clothing_store_backend.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.example.clothing_store_backend.dto.response.chat.ChatRoomResponse;
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Không tìm thấy User"));
    }

    @Transactional
    public ChatMessage processMessage(ChatMessageRequest request, boolean isAdmin, String senderEmail) {
        User sender = getUserByEmail(senderEmail);
        User customer = isAdmin ? userRepository.findById(request.getCustomerId()).orElseThrow() : sender;

        ChatMessage message = ChatMessage.builder()
                .customer(customer)
                .senderRole(isAdmin ? "ADMIN" : "CUSTOMER")
                .content(request.getContent())
                .isRead(false)
                .build();

        ChatMessage savedMsg = chatMessageRepository.save(message);

        // ĐÃ FIX LUỒNG: Bắn tin nhắn Realtime chuẩn
        if (!isAdmin) {
            // 1. Luồng cũ: Bắn tin nhắn vào khung chat (Nếu admin đang mở khung chat)
            messagingTemplate.convertAndSend("/topic/admin/chat", savedMsg);

            // 2. MỚI: Bắn thông báo lên Chuông (Dù admin đang ở trang nào cũng nhận được)
            messagingTemplate.convertAndSend("/topic/admin/notifications",
                    NotificationResponse.builder()
                            .type("CHAT")
                            .title("Tin nhắn mới!")
                            .message(sender.getFullName() + ": " + request.getContent())
                            .link("/admin/chat")
                            .build()
            );

            messagingTemplate.convertAndSendToUser(customer.getEmail(), "/queue/chat", savedMsg);
        } else {
            // Admin gửi -> Bắn về hàng đợi riêng của Khách đó
            messagingTemplate.convertAndSendToUser(customer.getEmail(), "/queue/chat", savedMsg);
            // Cũng bắn ra kênh Admin để đồng bộ nếu có nhiều Admin đang mở web
            messagingTemplate.convertAndSend("/topic/admin/chat", savedMsg);
        }

        return savedMsg;
    }

    @Transactional(readOnly = true)
    public List<ChatMessage> getChatHistory(Long targetCustomerId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = getUserByEmail(email);
        Long customerId = currentUser.getRole().name().equals("ADMIN") ? targetCustomerId : currentUser.getId();

        // ĐÃ FIX: Gọi hàm mới có dấu gạch dưới
        return chatMessageRepository.findByCustomer_IdOrderByTimestampAsc(customerId);
    }

    @Transactional(readOnly = true)
    public Page<ChatRoomResponse> getActiveChatRooms(Pageable pageable) {
        Page<User> customers = chatMessageRepository.findActiveChatCustomers(pageable);

        return customers.map(customer -> {
            ChatMessage lastMsg = chatMessageRepository.findFirstByCustomer_IdOrderByTimestampDesc(customer.getId());
            int unreadCount = chatMessageRepository.countUnreadMessagesFromCustomer(customer.getId());

            String lastMsgContent = "";
            if (lastMsg != null) {
                lastMsgContent = lastMsg.getContent();
                // Nếu Admin là người gửi tin cuối cùng, thêm chữ "Bạn: " vào trước
                if (lastMsg.getSenderRole().equals("ADMIN")) {
                    lastMsgContent = "Bạn: " + lastMsgContent;
                }
            }

            return ChatRoomResponse.builder()
                    .customerId(customer.getId())
                    .customerName(customer.getFullName() != null ? customer.getFullName() : "Khách hàng")
                    .customerEmail(customer.getEmail())
                    .lastMessage(lastMsgContent)
                    .lastMessageTime(lastMsg != null ? lastMsg.getTimestamp() : null)
                    .unreadCount(unreadCount)
                    .build();
        });
    }

    // THÊM HÀM NÀY: Để đánh dấu đã đọc
    @Transactional
    public void markAsRead(Long customerId) {
        chatMessageRepository.markMessagesAsRead(customerId);
    }
}