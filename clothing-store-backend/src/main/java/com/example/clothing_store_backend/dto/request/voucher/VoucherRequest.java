package com.example.clothing_store_backend.dto.request.voucher;
import com.example.clothing_store_backend.enums.DiscountType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class VoucherRequest {
    @NotNull private String code;
    @NotNull private String name;
    private String description;
    @NotNull private DiscountType discountType;
    @NotNull private BigDecimal discountValue;
    @NotNull private BigDecimal minOrderValue;
    private BigDecimal maxDiscountAmount;
    @NotNull private LocalDateTime startDate;
    @NotNull private LocalDateTime endDate;
}