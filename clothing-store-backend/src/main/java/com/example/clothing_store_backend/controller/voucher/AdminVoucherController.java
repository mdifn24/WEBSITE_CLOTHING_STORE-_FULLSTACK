package com.example.clothing_store_backend.controller.voucher;

import com.example.clothing_store_backend.dto.request.voucher.AssignVoucherRequest;
import com.example.clothing_store_backend.dto.request.voucher.VoucherRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.entity.voucher.Voucher;
import com.example.clothing_store_backend.service.voucher.VoucherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/vouchers")
@RequiredArgsConstructor
public class AdminVoucherController {

    private final VoucherService voucherService;

    // API create voucher
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Voucher>> createVoucher(@Valid @RequestBody VoucherRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Tạo voucher thành công", voucherService.createVoucher(request)));
    }

    // API assign voucher to custommer
    @PostMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> assignVoucher(@PathVariable Long id, @RequestBody AssignVoucherRequest request) {
        voucherService.assignVoucher(id, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Gửi voucher cho khách hàng thành công!", null));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Voucher>> getVoucherById(@PathVariable Long id) {
        // Trong VoucherService.java bạn có thể cần thêm hàm findById nếu chưa có
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", voucherService.getVoucherById(id)));
    }

    // API get all voucher
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<java.util.List<Voucher>>> getAllVouchers() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", voucherService.getAllVouchers()));
    }

    // Update voucher
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Voucher>> updateVoucher(
            @PathVariable Long id,
            @Valid @RequestBody VoucherRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật thành công", voucherService.updateVoucher(id, request)));
    }

    // API delete voucher
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteVoucher(@PathVariable Long id) {
        voucherService.deleteVoucher(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã khóa voucher", null));
    }

    // Lấy danh sách khách hàng đã nhận/dùng voucher này
    @GetMapping("/{id}/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<java.util.List<com.example.clothing_store_backend.dto.response.voucher.UserVoucherResponse>>> getVoucherUsage(@PathVariable Long id) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", voucherService.getVoucherUsage(id)));
    }
}