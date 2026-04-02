package com.example.clothing_store_backend.entity.user;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "addresses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Address {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore // Chống lặp JSON
    private User user;

    @Column(nullable = false, length = 100)
    private String receiverName; // Tên người nhận

    @Column(nullable = false, length = 20)
    private String phone;

    @Column(nullable = false, length = 255)
    private String fullAddress; // Địa chỉ chi tiết

    @Builder.Default
    @Column(nullable = false)
    @JsonProperty("isDefault")
    private boolean isDefault = false; // Địa chỉ mặc định
}