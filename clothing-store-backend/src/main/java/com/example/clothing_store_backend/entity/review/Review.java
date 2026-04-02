package com.example.clothing_store_backend.entity.review;

import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.entity.order.Order;
import com.example.clothing_store_backend.entity.product.Product;
import com.example.clothing_store_backend.enums.ReviewStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "reviews", uniqueConstraints = {
        // Đảm bảo 1 User chỉ được review 1 Product trong 1 Order cụ thể 1 lần duy nhất
        @UniqueConstraint(columnNames = {"user_id", "product_id", "order_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    // Phải map với Order để biết khách đánh giá cho lần mua nào
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(nullable = false)
    private int rating; // 1 đến 5 sao

    @Column(length = 200)
    private String title; // Tiêu đề (Tùy chọn)

    @Column(columnDefinition = "NVARCHAR(MAX)", nullable = false)
    private String content; // Nội dung review

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ReviewStatus status = ReviewStatus.PENDING; // Mặc định là chờ duyệt

    @Column(columnDefinition = "NVARCHAR(500)")
    private String rejectReason; // Lý do Admin từ chối (nếu có)

    @OneToMany(mappedBy = "review", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ReviewImage> images = new ArrayList<>();

    @Column(updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); this.updatedAt = LocalDateTime.now(); }
    @PreUpdate
    protected void onUpdate() { this.updatedAt = LocalDateTime.now(); }
}