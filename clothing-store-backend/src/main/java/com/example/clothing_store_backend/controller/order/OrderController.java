package com.example.clothing_store_backend.controller.order;

import com.example.clothing_store_backend.dto.request.order.CheckoutRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.order.OrderResponse;
import com.example.clothing_store_backend.entity.order.Order;
import com.example.clothing_store_backend.enums.PaymentMethod;
import com.example.clothing_store_backend.service.order.OrderService;
import com.example.clothing_store_backend.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Enumeration;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final VNPayService vnPayService;

    // API check out
    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<Object>> checkout(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @Valid @RequestBody CheckoutRequest request,
            HttpServletRequest httpRequest) { // Lấy Ip của máy khách

        OrderResponse order = orderService.createOrder(sessionId, request);

        // Khách chọn VNPay -> Trả về URL để FE Redirect
        if (order.getPaymentMethod() == PaymentMethod.VNPAY) {
            String paymentUrl = vnPayService.createPaymentUrl(order.getCode(), order.getFinalAmount().longValue(), httpRequest);
            return ResponseEntity.ok(new ApiResponse<>(true, "Vui lòng chuyển hướng sang thanh toán", paymentUrl));
        }

        // Khách chọn COD -> Trả về JSON thông tin đơn (đã hết bị lỗi JSON)
        return ResponseEntity.ok(new ApiResponse<>(true, "Đặt hàng thành công", order));
    }

    // API callback vnpay
    // API callback vnpay
    @GetMapping("/vnpay-callback")
    public ResponseEntity<Void> vnpayCallback(HttpServletRequest request) {
        Map<String, String> fields = new HashMap<>();
        for (Enumeration<String> params = request.getParameterNames(); params.hasMoreElements(); ) {
            String fieldName = params.nextElement();
            String fieldValue = request.getParameter(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                fields.put(fieldName, fieldValue);
            }
        }

        String vnp_SecureHash = request.getParameter("vnp_SecureHash");

        // Link Frontend React của bạn để điều hướng về sau khi xử lý xong
        String frontendUrl = "http://localhost:5173/payment-result";

        if (vnp_SecureHash == null) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                    .location(java.net.URI.create(frontendUrl + "?status=fail&message=MissingSignature")).build();
        }

        // Xác thực chữ ký
        if (vnPayService.verifySignature(fields)) {
            String orderCode = request.getParameter("vnp_TxnRef");
            String responseCode = request.getParameter("vnp_ResponseCode"); // "00" là thành công

            if ("00".equals(responseCode)) {
                // Thanh toán thành công -> Đổi status đơn hàng sang PAID
                orderService.processVNPayCallback(orderCode, true);

                // REDIRECT TRÌNH DUYỆT VỀ GIAO DIỆN REACT KÈM THÔNG BÁO THÀNH CÔNG
                return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                        .location(java.net.URI.create(frontendUrl + "?status=success&orderCode=" + orderCode))
                        .build();
            } else {
                // Thanh toán lỗi hoặc khách hủy -> Hủy đơn
                orderService.processVNPayCallback(orderCode, false);

                // REDIRECT TRÌNH DUYỆT VỀ GIAO DIỆN REACT KÈM THÔNG BÁO THẤT BẠI
                return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                        .location(java.net.URI.create(frontendUrl + "?status=fail&orderCode=" + orderCode))
                        .build();
            }
        } else {
            return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                    .location(java.net.URI.create(frontendUrl + "?status=fail&message=InvalidSignature")).build();
        }
    }

    // API my orders
    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<org.springframework.data.domain.Page<OrderResponse>>> getMyOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, org.springframework.data.domain.Sort.by("createdAt").descending());
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy lịch sử thành công", orderService.getMyOrders(pageable)));
    }

    // ĐÃ FIX: Thêm API lấy chi tiết đơn hàng cho khách
    @GetMapping("/detail/{code}")
    public ResponseEntity<ApiResponse<OrderResponse>> getMyOrderByCode(@PathVariable String code) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Chi tiết đơn hàng", orderService.getMyOrderByCode(code)));
    }

    // API cancel order
    @PostMapping("/{code}/cancel")
    public ResponseEntity<ApiResponse<String>> cancelOrder(
            @PathVariable String code,
            @RequestParam String reason) {
        orderService.cancelOrder(code, reason);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã hủy đơn hàng thành công!", null));
    }

    // API return order after delivered
    @PostMapping("/{code}/return")
    public ResponseEntity<ApiResponse<String>> requestReturn(
            @PathVariable String code,
            @RequestParam String reason) {
        orderService.requestReturn(code, reason);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã gửi yêu cầu trả hàng. Vui lòng chờ Admin duyệt.", null));
    }
}