package com.example.clothing_store_backend.controller.cart;

import com.example.clothing_store_backend.dto.request.cart.CartItemRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.cart.CartResponse;
import com.example.clothing_store_backend.service.cart.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    // Xem giỏ hàng
    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", cartService.getCartInfo(sessionId)));
    }

    // Thêm vào giỏ hàng
    @PostMapping("/add")
    public ResponseEntity<ApiResponse<String>> addToCart(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @Valid @RequestBody CartItemRequest request) {
        cartService.addToCart(sessionId, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã thêm vào giỏ hàng", null));
    }

    // Sửa số lượng (Truyền itemId của bảng cart_items, không phải variant_id)
    @PutMapping("/update/{itemId}")
    public ResponseEntity<ApiResponse<String>> updateQuantity(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @PathVariable Long itemId,
            @RequestParam int quantity) {
        cartService.updateCartItemQuantity(sessionId, itemId, quantity);
        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật số lượng thành công", null));
    }

    // Xóa 1 sản phẩm
    @DeleteMapping("/remove/{itemId}")
    public ResponseEntity<ApiResponse<String>> removeItem(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @PathVariable Long itemId) {
        cartService.removeCartItem(sessionId, itemId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã xóa sản phẩm khỏi giỏ", null));
    }

    // Làm sạch giỏ
    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<String>> clearCart(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId) {
        cartService.clearCart(sessionId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã làm sạch giỏ hàng", null));
    }
}