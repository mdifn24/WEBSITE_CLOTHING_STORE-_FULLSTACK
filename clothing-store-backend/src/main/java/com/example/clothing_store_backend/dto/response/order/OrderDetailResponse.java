package com.example.clothing_store_backend.dto.response.order;

import com.example.clothing_store_backend.dto.response.product.ProductVariantResponse;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class OrderDetailResponse {
    private Long id;
    private ProductVariantResponse productVariant;
    private int quantity;
    private BigDecimal priceAtPurchase;

    // THÊM 3 TRƯỜNG NÀY
    private Long productId;
    private String productName;
    private boolean isReviewed;
}