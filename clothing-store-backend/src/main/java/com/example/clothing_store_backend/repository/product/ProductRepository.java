package com.example.clothing_store_backend.repository.product;

import com.example.clothing_store_backend.entity.product.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
// JpaSpecificationExecutor giúp chúng ta viết các query lọc động (theo giá, tên, category...) cực kỳ mạnh mẽ
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    boolean existsByCode(String code);
    List<Product> findByCategoryId(Long categoryId);
}
