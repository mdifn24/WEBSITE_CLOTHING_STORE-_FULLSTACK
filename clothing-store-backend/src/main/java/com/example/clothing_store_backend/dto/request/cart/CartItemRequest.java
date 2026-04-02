package com.example.clothing_store_backend.dto.request.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CartItemRequest {
    @NotNull(message = "ID Biến thể không được trống")
    private Long productVariantId;

    @Min(value = 1, message = "Số lượng phải lớn hơn 0")
    private int quantity;
}