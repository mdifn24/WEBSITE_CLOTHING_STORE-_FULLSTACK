package com.example.clothing_store_backend.dto.response.product;
import lombok.Data;

@Data
public class ProductImageResponse {
    private Long id;
    private String imageUrl;
    private boolean isAvatar;
}