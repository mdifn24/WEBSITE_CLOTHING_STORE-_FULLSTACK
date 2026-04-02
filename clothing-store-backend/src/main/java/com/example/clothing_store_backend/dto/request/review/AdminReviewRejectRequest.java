package com.example.clothing_store_backend.dto.request.review;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AdminReviewRejectRequest {
    @NotBlank(message = "Vui lòng nhập lý do từ chối đánh giá")
    private String rejectReason;
}