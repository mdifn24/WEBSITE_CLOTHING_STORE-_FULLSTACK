package com.example.clothing_store_backend.enums;

public enum OrderStatus {
    PENDING,            // Chờ xác nhận
    CONFIRMED,          // Đã xác nhận
    PROCESSING,         // Đang chuẩn bị hàng
    SHIPPING,           // Đang giao hàng
    DELIVERED,          // Giao hàng thành công
    RETURN_REQUESTED,   // Yêu cầu trả hàng
    RETURN_APPROVED,    // Xác nhận trả hàng
    CANCELLED           // Đã hủy
}