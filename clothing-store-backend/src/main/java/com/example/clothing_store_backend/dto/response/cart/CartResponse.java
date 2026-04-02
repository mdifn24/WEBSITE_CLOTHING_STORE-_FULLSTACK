package com.example.clothing_store_backend.dto.response.cart;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class CartResponse {
    private Long cartId;
    private List<CartItemResponse> items;
    private BigDecimal cartTotal; // Tổng tiền cả giỏ hàng (chưa trừ Voucher)
}