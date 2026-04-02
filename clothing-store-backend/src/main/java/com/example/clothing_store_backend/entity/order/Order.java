package com.example.clothing_store_backend.entity.order;

import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.entity.voucher.Voucher;
import com.example.clothing_store_backend.enums.OrderStatus;
import com.example.clothing_store_backend.enums.PaymentMethod;
import com.example.clothing_store_backend.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // Mã đơn hàng (VD: ORD-20261012-ABC)

    // Khách hàng (Null nếu là vãng lai)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private User user;

    // --- SNAPSHOT THÔNG TIN GIAO HÀNG ---
    @Column(nullable = false)
    private String customerName;
    @Column(nullable = false)
    private String customerPhone;
    private String customerEmail;
    @Column(nullable = false)
    private String shippingAddress;

    // --- THÔNG TIN TÀI CHÍNH ---
    @Column(nullable = false)
    private BigDecimal totalAmount; // Tổng tiền hàng (Sau khi trừ Sale Product, trước khi áp Voucher)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "voucher_id")
    private Voucher voucher; // Voucher đã dùng

    @Column(nullable = false)
    private BigDecimal discountAmount; // Số tiền được Voucher giảm

    @Column(nullable = false)
    private BigDecimal finalAmount; // Số tiền khách thực trả (Total - Discount)

    // --- TRẠNG THÁI ---
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus paymentStatus;

    @Column(length = 500)
    private String note; // Ghi chú của khách

    @Column(length = 500)
    private String cancelReason; // Lý do hủy/trả hàng

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OrderDetail> orderDetails = new ArrayList<>();

    @Column(updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); this.updatedAt = LocalDateTime.now(); }
    @PreUpdate
    protected void onUpdate() { this.updatedAt = LocalDateTime.now(); }
}