package com.example.clothing_store_backend.dto.request.contact;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ContactReplyRequest {
    @NotBlank(message = "Nội dung trả lời không được để trống")
    private String replyMessage;
}