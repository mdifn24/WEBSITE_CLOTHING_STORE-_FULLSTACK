package com.example.clothing_store_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {
    private String type;    // "ORDER", "CHAT", "CONTACT", "REVIEW"
    private String title;   // Tiêu đề thông báo
    private String message; // Nội dung vắn tắt
    private String link;    // Đường dẫn để Admin click vào xử lý ngay
}