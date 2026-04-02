package com.example.clothing_store_backend.repository.product;

import com.example.clothing_store_backend.entity.product.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    // Kiểm tra xem áo này đã có màu và size này chưa (tránh trùng lặp)
    boolean existsByProductIdAndColorAndSize(Long productId, String color, String size);
}