package com.example.clothing_store_backend.repository.order;

import com.example.clothing_store_backend.entity.order.Order;
import com.example.clothing_store_backend.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByCode(String code);

    // Khách hàng xem lịch sử đơn của họ
    Page<Order> findByUserId(Long userId, Pageable pageable);

    // Admin lọc đơn hàng theo trạng thái
    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    @Query("SELECT o FROM Order o WHERE " +
            "(:status IS NULL OR o.status = :status) AND " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(o.code) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(o.customerName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(o.customerPhone) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Order> searchAndFilterOrders(@Param("status") OrderStatus status, @Param("keyword") String keyword, Pageable pageable);

    // Tính tổng doanh thu theo khoảng thời gian (chỉ tính đơn Giao thành công)
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.createdAt >= :startDate AND o.createdAt <= :endDate AND o.status = 'DELIVERED'")
    Double calculateRevenueBetween(@org.springframework.data.repository.query.Param("startDate") java.time.LocalDateTime startDate,
                                   @org.springframework.data.repository.query.Param("endDate") java.time.LocalDateTime endDate);

    java.util.List<com.example.clothing_store_backend.entity.order.Order> findByStatusAndPaymentMethodAndCreatedAtBefore(
            com.example.clothing_store_backend.enums.OrderStatus status,
            com.example.clothing_store_backend.enums.PaymentMethod paymentMethod,
            java.time.LocalDateTime cutoffTime
    );


}