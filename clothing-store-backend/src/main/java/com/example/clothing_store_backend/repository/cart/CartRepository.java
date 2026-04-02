package com.example.clothing_store_backend.repository.cart;

import com.example.clothing_store_backend.entity.cart.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByUserId(Long userId);
    Optional<Cart> findBySessionId(String sessionId);

    // Tìm các giỏ hàng đã quá 7 ngày không cập nhật để dọn rác
    List<Cart> findByUpdatedAtBefore(LocalDateTime cutoffDate);
}