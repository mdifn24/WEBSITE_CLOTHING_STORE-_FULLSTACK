package com.example.clothing_store_backend.dto.response.chat;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ChatRoomResponse {
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private int unreadCount; // Số tin nhắn chưa đọc
}