package com.example.clothing_store_backend.repository.user;

import com.example.clothing_store_backend.dto.response.user.CustomerAdminResponse;
import com.example.clothing_store_backend.entity.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    // Spring Data JPA sẽ tự động build query: SELECT * FROM users WHERE email = ?
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    // Dành cho Admin lọc Khách hàng
    @org.springframework.data.jpa.repository.Query("SELECT new com.example.clothing_store_backend.dto.response.user.CustomerAdminResponse(" +
            "u.id, u.fullName, u.email, u.phone, u.enabled, u.createdAt, " +
            "COALESCE((SELECT SUM(o.finalAmount) FROM Order o WHERE o.user.id = u.id AND o.status = 'DELIVERED'), 0)) " +
            "FROM User u WHERE u.role = 'CUSTOMER' " +
            "AND (:keyword IS NULL OR u.fullName LIKE %:keyword% OR u.email LIKE %:keyword% OR u.phone LIKE %:keyword% OR CAST(u.id AS string) LIKE %:keyword%) " +
            "AND (:enabled IS NULL OR u.enabled = :enabled) " +
            "AND (:startDate IS NULL OR u.createdAt >= :startDate) " +
            "AND (:minSpent IS NULL OR COALESCE((SELECT SUM(o.finalAmount) FROM Order o WHERE o.user.id = u.id AND o.status = 'DELIVERED'), 0) >= :minSpent)")
    org.springframework.data.domain.Page<CustomerAdminResponse> filterCustomers(
            @org.springframework.data.repository.query.Param("keyword") String keyword,
            @org.springframework.data.repository.query.Param("enabled") Boolean enabled,
            @org.springframework.data.repository.query.Param("startDate") java.time.LocalDateTime startDate,
            @org.springframework.data.repository.query.Param("minSpent") java.math.BigDecimal minSpent,
            org.springframework.data.domain.Pageable pageable);
}