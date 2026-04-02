package com.example.clothing_store_backend.dto.request.order;

import com.example.clothing_store_backend.enums.PaymentMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CheckoutRequest {
    @NotBlank(message = "Tên người nhận không được trống")
    private String customerName;

    @NotBlank(message = "Số điện thoại không được trống")
    private String customerPhone;

    private String customerEmail;

    @NotBlank(message = "Địa chỉ giao hàng không được trống")
    private String shippingAddress;

    private String note;

    @NotNull(message = "Vui lòng chọn phương thức thanh toán")
    private PaymentMethod paymentMethod; // COD hoặc VNPAY

    private String voucherCode; // Null nếu không xài mã giảm giá
}