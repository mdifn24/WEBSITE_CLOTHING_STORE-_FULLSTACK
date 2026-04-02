package com.example.clothing_store_backend.dto.request.product;

import com.example.clothing_store_backend.enums.DiscountType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class BulkDiscountRequest {
    // Chọn danh sách SP hoặc chọn Danh mục (Giống C#)
    private List<Long> productIds;
    private Long categoryId;

    @NotNull(message = "Loại giảm giá không được trống")
    private DiscountType discountType;

    @NotNull(message = "Mức giảm không được trống")
    private BigDecimal discountValue;

    @NotNull(message = "Ngày bắt đầu không được trống")
    private LocalDateTime startDate;

    @NotNull(message = "Ngày kết thúc không được trống")
    private LocalDateTime endDate;
}