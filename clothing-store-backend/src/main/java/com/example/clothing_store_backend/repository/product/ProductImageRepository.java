package com.example.clothing_store_backend.repository.product;

import com.example.clothing_store_backend.entity.product.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    Optional<ProductImage> findByProductIdAndIsAvatarTrue(Long productId);
}