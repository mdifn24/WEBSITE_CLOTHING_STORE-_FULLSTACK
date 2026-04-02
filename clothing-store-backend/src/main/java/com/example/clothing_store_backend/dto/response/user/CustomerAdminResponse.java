package com.example.clothing_store_backend.dto.response.user;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class CustomerAdminResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private boolean enabled; // Trạng thái Block/Active
    private LocalDateTime createdAt;
    private BigDecimal totalSpent; // Tổng tiền đã mua
}