package com.example.clothing_store_backend.controller.product;

import com.example.clothing_store_backend.dto.request.product.ProductVariantRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.product.ProductVariantResponse;
import com.example.clothing_store_backend.service.product.ProductVariantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminProductVariantController {

    private final ProductVariantService productVariantService;

    // Thêm biến thể mới vào một sản phẩm cụ thể
    @PostMapping("/products/{productId}/variants")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductVariantResponse>> addVariant(
            @PathVariable Long productId,
            @Valid @RequestBody ProductVariantRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thêm biến thể thành công", productVariantService.addVariant(productId, request)));
    }

    // Sửa thông tin biến thể (Thay đổi stock, price,...)
    @PutMapping("/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductVariantResponse>> updateVariant(
            @PathVariable Long variantId,
            @Valid @RequestBody ProductVariantRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật biến thể thành công", productVariantService.updateVariant(variantId, request)));
    }

    // Xóa biến thể
    @DeleteMapping("/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteVariant(@PathVariable Long variantId) {
        productVariantService.deleteVariant(variantId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Xóa biến thể thành công", null));
    }
}