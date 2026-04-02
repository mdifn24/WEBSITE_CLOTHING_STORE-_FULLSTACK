package com.example.clothing_store_backend.dto.response.cart;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CartItemResponse {
    private Long cartItemId;
    private Long productVariantId;
    private String productName;
    private String color;
    private String size;
    private int stock; // Báo cho FE biết còn hàng không
    private String imageUrl; // Lấy ảnh đại diện của Product
    private BigDecimal originalPrice;
    private BigDecimal discountedPrice; // Giá sau khi sale (tính realtime)
    private int quantity;
    private BigDecimal itemTotal; // = quantity * discountedPrice
}