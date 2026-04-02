package com.example.clothing_store_backend.entity.product;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.math.BigDecimal;

@Entity
@Table(name = "product_variants", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"product_id", "color", "size"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
// Tự động chuyển lệnh DELETE thành UPDATE deleted = 1
@SQLDelete(sql = "UPDATE product_variants SET deleted = 1 WHERE id=?")
// Mặc định các câu query SELECT sẽ chỉ lấy biến thể chưa bị xóa
@SQLRestriction("deleted = 0")
public class ProductVariant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false, length = 50)
    private String color;

    @Column(nullable = false, length = 20)
    private String size;

    @Column(nullable = false)
    private int stock;

    @Column(nullable = false)
    private BigDecimal price;

    @Builder.Default
    private boolean deleted = false; // Cờ xóa mềm

    public BigDecimal getDiscountedPrice() {
        if (product.getDiscountValue() != null && product.getSaleStartDate() != null && product.getSaleEndDate() != null) {
            java.time.LocalDateTime now = java.time.LocalDateTime.now();

            if (now.isAfter(product.getSaleStartDate()) && now.isBefore(product.getSaleEndDate())) {
                if (product.getDiscountType() == com.example.clothing_store_backend.enums.DiscountType.FIXED_AMOUNT) {
                    return this.price.subtract(product.getDiscountValue()).max(BigDecimal.ZERO);
                } else {
                    BigDecimal discountAmt = this.price.multiply(product.getDiscountValue()).divide(new BigDecimal("100"), java.math.RoundingMode.HALF_UP);
                    return this.price.subtract(discountAmt).max(BigDecimal.ZERO);
                }
            }
        }
        return this.price;
    }
}