package com.example.clothing_store_backend.enums;

public enum PaymentStatus {
    UNPAID,     // Chưa thanh toán
    PAID,       // Đã thanh toán (Dùng khi VNPay trả về thành công)
    REFUNDED    // Đã hoàn tiền
}