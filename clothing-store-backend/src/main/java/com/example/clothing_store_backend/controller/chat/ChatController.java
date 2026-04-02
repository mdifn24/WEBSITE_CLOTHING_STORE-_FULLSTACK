package com.example.clothing_store_backend.controller.chat;

import com.example.clothing_store_backend.dto.request.chat.ChatMessageRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.entity.chat.ChatMessage;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.service.chat.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import com.example.clothing_store_backend.dto.response.chat.ChatRoomResponse;
@RestController
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    // ==============================================
    // 1. KÊNH WEBSOCKET (REALTIME)
    // ==============================================

    // Khách hàng gửi tin nhắn lên
    @MessageMapping("/chat.customer")
    public void customerSendMessage(@Payload ChatMessageRequest request, Principal principal) {
        chatService.processMessage(request, false, principal.getName());
    }

    // Admin gửi tin nhắn cho khách
    @MessageMapping("/chat.admin")
    public void adminSendMessage(@Payload ChatMessageRequest request, Principal principal) {
        chatService.processMessage(request, true, principal.getName());
    }

    // ==============================================
    // 2. KÊNH REST API THÔNG THƯỜNG (LẤY LỊCH SỬ)
    // ==============================================

    // Khách hàng lấy lịch sử chat của mình
    @GetMapping("/api/chat/history")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getMyChatHistory() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", chatService.getChatHistory(null)));
    }

    // Admin lấy lịch sử chat với 1 khách
    @GetMapping("/api/admin/chat/{customerId}/history")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getChatHistoryForAdmin(@PathVariable Long customerId) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", chatService.getChatHistory(customerId)));
    }

    // Admin lấy danh sách các khách đang chat
    @GetMapping("/api/admin/chat/customers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<ChatRoomResponse>>> getActiveChatRooms(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", chatService.getActiveChatRooms(PageRequest.of(page, size))));
    }

    // THÊM API NÀY
    @PatchMapping("/api/admin/chat/{customerId}/read")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> markAsRead(@PathVariable Long customerId) {
        chatService.markAsRead(customerId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã đánh dấu đọc", null));
    }
}