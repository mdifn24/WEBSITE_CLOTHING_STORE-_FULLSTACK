package com.example.clothing_store_backend.dto.request.chat;

import lombok.Data;

@Data
public class ChatMessageRequest {
    // Nếu là Khách gửi, không cần truyền customerId (lấy từ Token).
    // Nếu là Admin gửi cho khách, bắt buộc phải truyền customerId.
    private Long customerId;

    private String content;
}