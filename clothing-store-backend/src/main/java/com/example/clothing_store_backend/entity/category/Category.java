package com.example.clothing_store_backend.entity.category;

import com.example.clothing_store_backend.entity.product.Product;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "categories")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
// Tự động chuyển lệnh DELETE thành UPDATE deleted = 1 (SQL Server dùng 1/0 cho boolean)
@SQLDelete(sql = "UPDATE categories SET deleted = 1 WHERE id=?")
// Tự động lọc các danh mục chưa bị xóa khi SELECT
@SQLRestriction("deleted = 0")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    @Builder.Default
    private boolean deleted = false;

    @OneToMany(mappedBy = "category", fetch = FetchType.LAZY)
    @Builder.Default
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<Product> products = new ArrayList<>();
}