package com.example.clothing_store_backend.repository.order;

import com.example.clothing_store_backend.dto.response.dashboard.TopProductProjection;
import com.example.clothing_store_backend.entity.order.OrderDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {
    @Query("SELECT p.id AS productId, p.name AS productName, SUM(od.quantity) AS totalSold " +
            "FROM OrderDetail od JOIN od.productVariant pv JOIN pv.product p JOIN od.order o " +
            "WHERE o.status = 'DELIVERED' " +
            "GROUP BY p.id, p.name " +
            "ORDER BY totalSold DESC")
    org.springframework.data.domain.Page<TopProductProjection> getTopSellingProducts(org.springframework.data.domain.Pageable pageable);
}