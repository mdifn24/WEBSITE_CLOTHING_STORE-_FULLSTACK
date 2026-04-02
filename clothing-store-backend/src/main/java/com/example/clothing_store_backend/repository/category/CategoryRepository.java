package com.example.clothing_store_backend.repository.category;

import com.example.clothing_store_backend.entity.category.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByName(String name);

    // Kiểm tra xem tên đã tồn tại ở một danh mục KHÁC (khác ID) hay chưa
    boolean existsByNameAndIdNot(String name, Long id);
}