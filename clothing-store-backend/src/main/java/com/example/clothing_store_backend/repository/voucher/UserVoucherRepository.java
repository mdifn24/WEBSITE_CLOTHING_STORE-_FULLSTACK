package com.example.clothing_store_backend.repository.voucher;

import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.entity.voucher.UserVoucher;
import com.example.clothing_store_backend.entity.voucher.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserVoucherRepository extends JpaRepository<UserVoucher, Long> {

    // Tìm 1 voucher cụ thể của 1 user
    Optional<UserVoucher> findByUserIdAndVoucherCode(Long userId, String voucherCode);

    // Dành cho Customer: Xem danh sách voucher còn hạn, chưa dùng
    @Query("SELECT uv FROM UserVoucher uv WHERE uv.user.id = :userId AND uv.isUsed = false AND uv.voucher.active = true AND uv.voucher.endDate >= :now")
    List<UserVoucher> findValidVouchersForUser(@Param("userId") Long userId, @Param("now") LocalDateTime now);

    boolean existsByUserAndVoucher(User user, Voucher voucher);

    List<UserVoucher> findByVoucherId(Long voucherId);
}