package com.example.clothing_store_backend.repository.review;

import com.example.clothing_store_backend.entity.review.Review;
import com.example.clothing_store_backend.enums.ReviewStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    // Kiem tra xem khach da danh gia san pham nay trong don hang nay chua (Chống spam)
    boolean existsByUserIdAndProductIdAndOrderId(Long userId, Long productId, Long orderId);

    // Khach hang xem lich su danh gia cua minh
    Page<Review> findByUserId(Long userId, Pageable pageable);

    // Hien thi danh sach review cho tat ca moi nguoi xem (Chỉ lay cac danh gia da duoc Approved)
    Page<Review> findByProductIdAndStatus(Long productId, ReviewStatus status, Pageable pageable);

    // Admin xem va loc toan bo review
    Page<Review> findByStatus(ReviewStatus status, Pageable pageable);

    // Query de tu dong tinh so sao trung binh cua 1 san pham
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product.id = :productId AND r.status = 'APPROVED'")
    Double calculateAverageRating(@Param("productId") Long productId);

    // Đếm tổng số review đã duyệt của sản phẩm
    @Query("SELECT COUNT(r) FROM Review r WHERE r.product.id = :productId AND r.status = 'APPROVED'")
    Integer countApprovedReviews(@Param("productId") Long productId);

    @Query("SELECT r FROM Review r WHERE " +
            "(:status IS NULL OR r.status = :status) AND " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(r.content) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.user.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.product.name) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Review> searchAndFilterReviews(@Param("status") ReviewStatus status, @Param("keyword") String keyword, Pageable pageable);
}