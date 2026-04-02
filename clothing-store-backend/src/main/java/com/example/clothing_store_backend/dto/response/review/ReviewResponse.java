package com.example.clothing_store_backend.dto.response.review;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ReviewResponse {
    private Long id;
    private Long productId;
    private int rating;
    private String title;
    private String content;
    private String status;
    private String authorName; // Chỉ trả về tên/email người dùng, không trả cả Object User
    private List<String> imageUrls;
    private LocalDateTime createdAt;
    private String productName;
    private String rejectReason;
}