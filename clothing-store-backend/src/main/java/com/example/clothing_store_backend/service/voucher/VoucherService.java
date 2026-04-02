package com.example.clothing_store_backend.service.voucher;

import com.example.clothing_store_backend.dto.request.voucher.AssignVoucherRequest;
import com.example.clothing_store_backend.dto.request.voucher.VoucherRequest;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.entity.voucher.UserVoucher;
import com.example.clothing_store_backend.entity.voucher.Voucher;
import com.example.clothing_store_backend.enums.DiscountType;
import com.example.clothing_store_backend.repository.user.UserRepository;
import com.example.clothing_store_backend.repository.voucher.UserVoucherRepository;
import com.example.clothing_store_backend.repository.voucher.VoucherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VoucherService {

    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final UserRepository userRepository;

    // --- ADMIN LOGIC ---

    // 1. Xem tất cả Voucher
    @Transactional(readOnly = true)
    public List<Voucher> getAllVouchers() {
        return voucherRepository.findAll();
    }

    // 2. Cập nhật Voucher
    @Transactional
    public Voucher updateVoucher(Long id, VoucherRequest request) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Voucher không tồn tại!"));

        // Nếu Admin đổi mã code, phải check xem mã mới có bị trùng không
        if (!voucher.getCode().equalsIgnoreCase(request.getCode()) && voucherRepository.existsByCode(request.getCode())) {
            throw new RuntimeException("Mã Voucher đã tồn tại!");
        }

        voucher.setCode(request.getCode().toUpperCase());
        voucher.setName(request.getName());
        voucher.setDescription(request.getDescription());
        voucher.setDiscountType(request.getDiscountType());
        voucher.setDiscountValue(request.getDiscountValue());
        voucher.setMinOrderValue(request.getMinOrderValue());
        voucher.setMaxDiscountAmount(request.getMaxDiscountAmount());
        voucher.setStartDate(request.getStartDate());
        voucher.setEndDate(request.getEndDate());

        return voucherRepository.save(voucher);
    }

    // 3. Xóa Voucher (Nên dùng Soft Delete để không bị lỗi lịch sử đơn hàng cũ)
    @Transactional
    public void deleteVoucher(Long id) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Voucher không tồn tại!"));

        // Khóa voucher lại thay vì xóa hẳn khỏi Database
        voucher.setActive(false);
        voucherRepository.save(voucher);
    }
    @Transactional
    public Voucher createVoucher(VoucherRequest request) {
        if (voucherRepository.existsByCode(request.getCode())) {
            throw new RuntimeException("Mã Voucher đã tồn tại!");
        }
        Voucher voucher = Voucher.builder()
                .code(request.getCode().toUpperCase())
                .name(request.getName())
                .description(request.getDescription())
                .discountType(request.getDiscountType())
                .discountValue(request.getDiscountValue())
                .minOrderValue(request.getMinOrderValue())
                .maxDiscountAmount(request.getMaxDiscountAmount())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();
        return voucherRepository.save(voucher);
    }

    @Transactional
    public void assignVoucher(Long voucherId, AssignVoucherRequest request) {
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new RuntimeException("Voucher không tồn tại"));

        List<User> targetUsers;
        if (request.isSendToAll()) {
            targetUsers = userRepository.findAll(); // Lấy tất cả khách hàng
        } else {
            targetUsers = userRepository.findAllById(request.getUserIds()); // Theo danh sách
        }

        List<UserVoucher> assignments = new ArrayList<>();
        for (User user : targetUsers) {
            // Kiểm tra xem user đã có voucher này chưa để tránh gửi trùng
            if (!userVoucherRepository.existsByUserAndVoucher(user, voucher)) {
                assignments.add(UserVoucher.builder()
                        .user(user)
                        .voucher(voucher)
                        .isUsed(false)
                        .build());
            }
        }
        userVoucherRepository.saveAll(assignments);
    }

    @Transactional(readOnly = true)
    public List<com.example.clothing_store_backend.dto.response.voucher.UserVoucherResponse> getVoucherUsage(Long voucherId) {
        return userVoucherRepository.findByVoucherId(voucherId).stream().map(uv ->
                com.example.clothing_store_backend.dto.response.voucher.UserVoucherResponse.builder()
                        .id(uv.getId())
                        .customerEmail(uv.getUser().getEmail())
                        .isUsed(uv.isUsed())
                        .usedAt(uv.getUsedAt())
                        .build()
        ).collect(Collectors.toList());
    }
    // --- CUSTOMER LOGIC ---

    // Khách hàng xem danh sách voucher của mình (chưa dùng, còn hạn)
    @Transactional(readOnly = true)
    public List<Voucher> getMyValidVouchers(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return userVoucherRepository.findValidVouchersForUser(user.getId(), LocalDateTime.now())
                .stream()
                .map(UserVoucher::getVoucher)
                .collect(Collectors.toList());
    }

    // Kiểm tra và tính toán số tiền được giảm khi thanh toán
    @Transactional(readOnly = true)
    public BigDecimal calculateVoucherDiscount(String userEmail, String code, BigDecimal orderTotal) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserVoucher userVoucher = userVoucherRepository.findByUserIdAndVoucherCode(user.getId(), code)
                .orElseThrow(() -> new RuntimeException("Bạn không sở hữu mã giảm giá này!"));

        Voucher voucher = userVoucher.getVoucher();
        LocalDateTime now = LocalDateTime.now();

        // Kiểm tra điều kiện
        if (userVoucher.isUsed()) throw new RuntimeException("Mã giảm giá này đã được sử dụng!");
        if (!voucher.isActive()) throw new RuntimeException("Mã giảm giá đã bị khóa!");
        if (now.isBefore(voucher.getStartDate()) || now.isAfter(voucher.getEndDate())) {
            throw new RuntimeException("Mã giảm giá đã hết hạn hoặc chưa đến ngày sử dụng!");
        }
        if (orderTotal.compareTo(voucher.getMinOrderValue()) < 0) {
            throw new RuntimeException("Đơn hàng chưa đạt giá trị tối thiểu " + voucher.getMinOrderValue() + " để dùng mã này!");
        }

        // Tính toán số tiền giảm
        BigDecimal discountAmount;
        if (voucher.getDiscountType() == DiscountType.FIXED_AMOUNT) {
            discountAmount = voucher.getDiscountValue();
        } else {
            discountAmount = orderTotal.multiply(voucher.getDiscountValue()).divide(new BigDecimal("100"), RoundingMode.HALF_UP);
            if (voucher.getMaxDiscountAmount() != null && discountAmount.compareTo(voucher.getMaxDiscountAmount()) > 0) {
                discountAmount = voucher.getMaxDiscountAmount(); // Capping số tiền giảm tối đa
            }
        }

        // Đảm bảo không giảm lố tổng tiền đơn hàng
        return discountAmount.compareTo(orderTotal) > 0 ? orderTotal : discountAmount;
    }

    @Transactional(readOnly = true)
    public Voucher getVoucherById(Long id) {
        return voucherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Voucher không tồn tại!"));
    }
}