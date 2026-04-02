package com.example.clothing_store_backend.controller.product;

import com.example.clothing_store_backend.dto.request.product.BulkDiscountRequest;
import com.example.clothing_store_backend.dto.response.product.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import java.math.BigDecimal;
import com.example.clothing_store_backend.dto.request.product.ProductRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.service.product.ProductService;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
public class AdminProductController {

    private final ProductService productService;

    // API get all products
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getAllProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        // Tái sử dụng lại logic lọc động (Specification) cực mạnh từ ProductService
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<ProductResponse> products = productService.getProducts(keyword, categoryId, minPrice, maxPrice, null, pageable);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy danh sách sản phẩm thành công", products));
    }

    // API get prodcut by id
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> getProductById(@PathVariable Long id) {
        ProductResponse product = productService.getProductById(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy chi tiết sản phẩm thành công", product));
    }


    // API create product
    @PostMapping(consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> createProduct(
            // Dùng @RequestPart để Spring hiểu nó là 1 khối JSON gắn kèm trong form-data
            @Valid @RequestPart("product") @Parameter(description = "JSON chứa thông tin sản phẩm và biến thể", content = @Content(mediaType = "application/json")) ProductRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar,
            @RequestPart(value = "images", required = false) List<MultipartFile> images
    ) {
        productService.createProductWithDetails(request, avatar, images);
        return ResponseEntity.ok(new ApiResponse<>(true, "Tạo sản phẩm, ảnh và biến thể thành công!", null));
    }


    // API delete product
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã xóa sản phẩm", null));
    }


    // API update products
    @PatchMapping(value = "/{id}", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProduct(
            @PathVariable Long id,
            @RequestPart(value = "product", required = false) @Parameter(description = "JSON chứa thông tin sản phẩm cần sửa", content = @Content(mediaType = "application/json")) ProductRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar,
            @RequestPart(value = "images", required = false) List<MultipartFile> images
    ) {
        ProductResponse updatedProduct = productService.updateProduct(id, request, avatar, images);
        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật sản phẩm thành công", updatedProduct));
    }

    // API delete image product
    @DeleteMapping("/images/{imageId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteImage(@PathVariable Long imageId) {
        productService.deleteProductImage(imageId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã xóa ảnh", null));
    }

    // API apply discount
    @PostMapping("/apply-discount")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> applyBulkDiscount(
            @Valid @RequestBody BulkDiscountRequest request) {
        productService.applyBulkDiscount(request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Áp dụng giảm giá thành công!", null));
    }

    // API remove discount
    @PostMapping("/remove-discount")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> removeBulkDiscount(
            @RequestParam(required = false) java.util.List<Long> productIds,
            @RequestParam(required = false) Long categoryId) {
        productService.removeBulkDiscount(productIds, categoryId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã gỡ bỏ giảm giá!", null));
    }
}