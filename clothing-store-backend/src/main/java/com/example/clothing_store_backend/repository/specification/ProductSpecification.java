package com.example.clothing_store_backend.repository.specification;

import com.example.clothing_store_backend.entity.product.Product;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class ProductSpecification {

    public static Specification<Product> filterProducts(String keyword, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice, Boolean isSale) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (keyword != null && !keyword.trim().isEmpty()) {
                String likeKeyword = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), likeKeyword),
                        cb.like(cb.lower(root.get("code")), likeKeyword)
                ));
            }

            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("basePrice"), minPrice));
            }

            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("basePrice"), maxPrice));
            }

            // LOGIC LỌC HÀNG ĐANG GIẢM GIÁ (SALE)
            if (isSale != null && isSale) {
                LocalDateTime now = LocalDateTime.now();
                predicates.add(cb.isNotNull(root.get("discountValue")));
                predicates.add(cb.lessThanOrEqualTo(root.get("saleStartDate"), now));
                predicates.add(cb.greaterThanOrEqualTo(root.get("saleEndDate"), now));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}