package com.example.clothing_store_backend.dto.request.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class ProductRequest {
    @NotBlank(message = "Mã sản phẩm không được để trống")
    private String code;

    @NotBlank(message = "Tên sản phẩm không được để trống")
    private String name;

    private String description;

    @NotNull(message = "Giá gốc không được để trống")
    @Min(value = 0, message = "Giá không được âm")
    private BigDecimal basePrice;

    @NotNull(message = "ID Danh mục không được để trống")
    private Long categoryId;

    // Danh sách biến thể đi kèm luôn khi tạo sản phẩm
    @Valid
    private List<ProductVariantRequest> variants;
}