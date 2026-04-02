package com.example.clothing_store_backend.controller.voucher;

import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.entity.voucher.Voucher;
import com.example.clothing_store_backend.service.voucher.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
public class CustomerVoucherController {

    private final VoucherService voucherService;

    // Khách hàng xem giỏ voucher của mình
    @GetMapping("/my-vouchers")
    public ResponseEntity<ApiResponse<List<Voucher>>> getMyVouchers() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách voucher thành công", voucherService.getMyValidVouchers(email)));
    }

    // Trả về số tiền được giảm để Frontend cập nhật giỏ hàng realtime
    @GetMapping("/check")
    public ResponseEntity<ApiResponse<BigDecimal>> checkVoucher(
            @RequestParam String code,
            @RequestParam BigDecimal orderTotal) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        BigDecimal discountAmount = voucherService.calculateVoucherDiscount(email, code, orderTotal);
        return ResponseEntity.ok(new ApiResponse<>(true, "Mã hợp lệ", discountAmount));
    }
}