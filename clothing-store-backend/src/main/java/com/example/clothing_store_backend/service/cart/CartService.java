package com.example.clothing_store_backend.service.cart;

import com.example.clothing_store_backend.dto.request.cart.CartItemRequest;
import com.example.clothing_store_backend.dto.response.cart.CartItemResponse;
import com.example.clothing_store_backend.dto.response.cart.CartResponse;
import com.example.clothing_store_backend.entity.cart.Cart;
import com.example.clothing_store_backend.entity.cart.CartItem;
import com.example.clothing_store_backend.entity.product.Product;
import com.example.clothing_store_backend.entity.product.ProductImage;
import com.example.clothing_store_backend.entity.product.ProductVariant;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.repository.cart.CartItemRepository;
import com.example.clothing_store_backend.repository.cart.CartRepository;
import com.example.clothing_store_backend.repository.product.ProductVariantRepository;
import com.example.clothing_store_backend.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository productVariantRepository;
    private final UserRepository userRepository;

    // --- LOGIC TÌM / TẠO GIỎ HÀNG (Nhận diện Đăng nhập vs Vãng lai) ---
    private Cart getOrCreateCart(String sessionId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();

        // Trạng thái: Đã đăng nhập
        if (email != null && !email.equals("anonymousUser")) {
            User user = userRepository.findByEmail(email).orElseThrow();
            return cartRepository.findByUserId(user.getId())
                    .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));
        }
        // Trạng thái: Khách vãng lai
        else {
            if (sessionId == null || sessionId.trim().isEmpty()) {
                throw new RuntimeException("Thiếu Session-Id cho khách vãng lai");
            }
            return cartRepository.findBySessionId(sessionId)
                    .orElseGet(() -> cartRepository.save(Cart.builder().sessionId(sessionId).build()));
        }
    }

    // --- 1. LẤY CHI TIẾT GIỎ HÀNG (Tính toán giá Realtime) ---
    @Transactional(readOnly = true)
    public CartResponse getCartInfo(String sessionId) {
        Cart cart = getOrCreateCart(sessionId);

        CartResponse response = new CartResponse();
        response.setCartId(cart.getId());

        BigDecimal cartTotal = BigDecimal.ZERO;
        List<CartItemResponse> itemResponses = new java.util.ArrayList<>();

        for (CartItem item : cart.getItems()) {
            ProductVariant variant = item.getProductVariant();
            Product product = variant.getProduct();

            CartItemResponse itemRes = new CartItemResponse();
            itemRes.setCartItemId(item.getId());
            itemRes.setProductVariantId(variant.getId());
            itemRes.setProductName(product.getName());
            itemRes.setColor(variant.getColor());
            itemRes.setSize(variant.getSize());
            itemRes.setStock(variant.getStock());

            // Lấy ảnh Avatar
            Optional<ProductImage> avatar = product.getImages().stream().filter(ProductImage::isAvatar).findFirst();
            avatar.ifPresent(img -> itemRes.setImageUrl(img.getImageUrl()));

            // Tính giá (Có gọi hàm getDiscountedPrice() trong Entity)
            itemRes.setOriginalPrice(variant.getPrice());
            BigDecimal priceToUse = variant.getDiscountedPrice();
            itemRes.setDiscountedPrice(priceToUse);
            itemRes.setQuantity(item.getQuantity());

            BigDecimal itemTotal = priceToUse.multiply(new BigDecimal(item.getQuantity()));
            itemRes.setItemTotal(itemTotal);

            cartTotal = cartTotal.add(itemTotal);
            itemResponses.add(itemRes);
        }

        response.setItems(itemResponses);
        response.setCartTotal(cartTotal);
        return response;
    }

    // --- 2. THÊM VÀO GIỎ HÀNG ---
    @Transactional
    public void addToCart(String sessionId, CartItemRequest request) {
        Cart cart = getOrCreateCart(sessionId);
        ProductVariant variant = productVariantRepository.findById(request.getProductVariantId())
                .orElseThrow(() -> new RuntimeException("Biến thể không tồn tại!"));

        if (variant.getStock() < request.getQuantity()) {
            throw new RuntimeException("Số lượng tồn kho không đủ!");
        }

        // Kiểm tra xem sản phẩm này đã có trong giỏ chưa
        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(i -> i.getProductVariant().getId().equals(variant.getId()))
                .findFirst();

        if (existingItem.isPresent()) {
            // Có rồi thì cộng dồn số lượng
            CartItem item = existingItem.get();
            int newQuantity = item.getQuantity() + request.getQuantity();
            if (newQuantity > variant.getStock()) throw new RuntimeException("Vượt quá tồn kho cho phép!");
            item.setQuantity(newQuantity);
            cartItemRepository.save(item);
        } else {
            // Chưa có thì tạo mới
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .productVariant(variant)
                    .quantity(request.getQuantity())
                    .build();
            cartItemRepository.save(newItem);
        }

        // Cập nhật lại thời gian của Cart để tránh bị xóa rác
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
    }

    // --- 3. SỬA SỐ LƯỢNG ---
    @Transactional
    public void updateCartItemQuantity(String sessionId, Long cartItemId, int newQuantity) {
        Cart cart = getOrCreateCart(sessionId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không có trong giỏ hàng!"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException("Không có quyền sửa giỏ hàng này!");
        }

        if (newQuantity <= 0) {
            cartItemRepository.delete(item); // Về 0 thì xóa luôn
        } else {
            if (newQuantity > item.getProductVariant().getStock()) {
                throw new RuntimeException("Vượt quá tồn kho cho phép!");
            }
            item.setQuantity(newQuantity);
            cartItemRepository.save(item);
        }

        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
    }

    // --- 4. XÓA 1 SẢN PHẨM KHỎI GIỎ ---
    @Transactional
    public void removeCartItem(String sessionId, Long cartItemId) {
        Cart cart = getOrCreateCart(sessionId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không có trong giỏ hàng!"));

        if (item.getCart().getId().equals(cart.getId())) {
            cartItemRepository.delete(item);
            cart.setUpdatedAt(LocalDateTime.now());
            cartRepository.save(cart);
        }
    }

    // --- 5. LÀM SẠCH GIỎ HÀNG (CLEAR) ---
    @Transactional
    public void clearCart(String sessionId) {
        Cart cart = getOrCreateCart(sessionId);
        cartItemRepository.deleteAll(cart.getItems());
        cart.getItems().clear();
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
    }

    // --- 6. CRONJOB: XÓA GIỎ HÀNG RÁC SAU 7 NGÀY ---
    // Chạy vào lúc 00:00 mỗi đêm
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void cleanupOldCarts() {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(7);
        List<Cart> oldCarts = cartRepository.findByUpdatedAtBefore(cutoff);
        if (!oldCarts.isEmpty()) {
            cartRepository.deleteAll(oldCarts);
            System.out.println("Đã dọn dẹp " + oldCarts.size() + " giỏ hàng rác (quá 7 ngày).");
        }
    }
}