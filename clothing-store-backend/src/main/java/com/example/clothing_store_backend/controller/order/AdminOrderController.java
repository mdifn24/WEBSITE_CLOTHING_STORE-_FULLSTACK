package com.example.clothing_store_backend.controller.order;

import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.order.OrderResponse;
import com.example.clothing_store_backend.enums.OrderStatus;
import com.example.clothing_store_backend.service.order.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> getAllOrders(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", orderService.getAllOrders(status, keyword, pageable)));
    }

    @GetMapping("/detail/{code}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderByCode(@PathVariable String code) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", orderService.getOrderByCode(code)));
    }

    @PatchMapping("/{code}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateStatus(
            @PathVariable String code,
            @RequestParam OrderStatus newStatus) {
        orderService.updateOrderStatus(code, newStatus);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã cập nhật trạng thái thành: " + newStatus.name(), null));
    }
}