package com.example.clothing_store_backend.entity.product;

import com.example.clothing_store_backend.entity.category.Category;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
// Tự động chuyển lệnh DELETE thành UPDATE deleted = true
@SQLDelete(sql = "UPDATE products SET deleted = 1 WHERE id=?")
// Mặc định các câu query SELECT sẽ chỉ lấy các sản phẩm chưa bị xóa (mềm)
@SQLRestriction("deleted = 0")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // Mã sản phẩm phục vụ tìm kiếm [cite: 30]

    @Column(nullable = false, length = 200)
    private String name;

    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String description;

    @Column(nullable = false)
    private BigDecimal basePrice; // Giá gốc mặc định

    @Builder.Default
    private boolean deleted = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    // Quan hệ 1-N với Ảnh
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ProductImage> images = new ArrayList<>();

    // Quan hệ 1-N với Biến thể
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ProductVariant> variants = new ArrayList<>();

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); }

    @PreUpdate
    protected void onUpdate() { this.updatedAt = LocalDateTime.now(); }

    // --- THÔNG TIN GIẢM GIÁ (Cải tiến từ C# cũ) ---
    @Enumerated(EnumType.STRING)
    private com.example.clothing_store_backend.enums.DiscountType discountType;

    private java.math.BigDecimal discountValue;
    private java.time.LocalDateTime saleStartDate;
    private java.time.LocalDateTime saleEndDate;

    // Getter tự động tính toán giá Sale theo thời gian thực (Cực kỳ an toàn, không sợ đè mất giá gốc)
    public java.math.BigDecimal getDiscountedPrice() {
        if (discountValue != null && saleStartDate != null && saleEndDate != null) {
            java.time.LocalDateTime now = java.time.LocalDateTime.now();

            // Nếu đang trong thời gian Sale
            if (now.isAfter(saleStartDate) && now.isBefore(saleEndDate)) {
                if (discountType == com.example.clothing_store_backend.enums.DiscountType.FIXED_AMOUNT) {
                    return basePrice.subtract(discountValue).max(java.math.BigDecimal.ZERO);
                } else {
                    // Tính %
                    java.math.BigDecimal discountAmt = basePrice.multiply(discountValue).divide(new java.math.BigDecimal("100"), java.math.RoundingMode.HALF_UP);
                    return basePrice.subtract(discountAmt).max(java.math.BigDecimal.ZERO);
                }
            }
        }
        return basePrice; // Hết thời gian Sale tự động trả về giá gốc
    }

    // --- THỐNG KÊ ĐÁNH GIÁ (Cập nhật tự động khi Admin Approve Review) ---
    @Builder.Default
    private Double averageRating = 0.0;
    @Builder.Default
    private Integer totalReviews = 0;

    @Builder.Default
    private Integer soldQuantity = 0;

}