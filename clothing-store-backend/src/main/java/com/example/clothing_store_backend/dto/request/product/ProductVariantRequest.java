package com.example.clothing_store_backend.dto.request.product;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductVariantRequest {
    @NotBlank(message = "Màu sắc không được để trống")
    private String color;

    @NotBlank(message = "Kích cỡ không được để trống")
    private String size;

    @Min(value = 0, message = "Số lượng không được âm")
    private int stock;

    @Min(value = 0, message = "Giá không được âm")
    private BigDecimal price;
}