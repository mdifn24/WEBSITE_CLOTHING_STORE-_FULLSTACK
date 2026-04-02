package com.example.clothing_store_backend.dto.response.product;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductVariantResponse {
    private Long id;
    private String color;
    private String size;
    private int stock;
    private BigDecimal price;
    private BigDecimal discountedPrice;
}