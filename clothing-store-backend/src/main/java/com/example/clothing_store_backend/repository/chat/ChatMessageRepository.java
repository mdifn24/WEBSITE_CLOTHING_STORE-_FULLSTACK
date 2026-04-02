package com.example.clothing_store_backend.repository.chat;

import com.example.clothing_store_backend.entity.chat.ChatMessage;
import com.example.clothing_store_backend.entity.user.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByCustomer_IdOrderByTimestampAsc(Long customerId);

    @Query("SELECT c.customer FROM ChatMessage c GROUP BY c.customer ORDER BY MAX(c.timestamp) DESC")
    Page<User> findActiveChatCustomers(Pageable pageable);

    // --- CÁC HÀM MỚI THÊM CHO TÍNH NĂNG MESSENGER ---

    // 1. Lấy tin nhắn cuối cùng của 1 khách hàng
    ChatMessage findFirstByCustomer_IdOrderByTimestampDesc(Long customerId);

    // 2. Đếm số tin nhắn KHÁCH GỬI mà ADMIN CHƯA ĐỌC
    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.customer.id = :customerId AND m.senderRole = 'CUSTOMER' AND m.isRead = false")
    int countUnreadMessagesFromCustomer(@Param("customerId") Long customerId);

    // 3. Đánh dấu toàn bộ tin nhắn của khách này thành ĐÃ ĐỌC
    @Modifying
    @Query("UPDATE ChatMessage m SET m.isRead = true WHERE m.customer.id = :customerId AND m.senderRole = 'CUSTOMER' AND m.isRead = false")
    void markMessagesAsRead(@Param("customerId") Long customerId);
}