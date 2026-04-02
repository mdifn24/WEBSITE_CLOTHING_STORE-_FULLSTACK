package com.example.clothing_store_backend.dto.response.product;

// QUAN TRỌNG: Import CategoryResponse thay vì Category entity
import com.example.clothing_store_backend.dto.response.category.CategoryResponse;
import com.example.clothing_store_backend.enums.DiscountType;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ProductResponse {
    private Long id;
    private String code;
    private String name;
    private String description;
    private BigDecimal basePrice;

    // ĐÃ FIX: Không dùng Entity Category nữa, dùng DTO
    private CategoryResponse category;

    private List<ProductImageResponse> images;
    private List<ProductVariantResponse> variants;
    private LocalDateTime createdAt;

    // Các trường Khuyến mãi
    private DiscountType discountType;
    private BigDecimal discountValue;
    private LocalDateTime saleStartDate;
    private LocalDateTime saleEndDate;

    // Các trường thống kê
    private Double averageRating;
    private Integer totalReviews;
    private Integer soldQuantity;
}