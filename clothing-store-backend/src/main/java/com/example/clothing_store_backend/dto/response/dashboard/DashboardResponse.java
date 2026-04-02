package com.example.clothing_store_backend.dto.response.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private Double revenueToday;
    private Double revenueThisMonth;
    private Long totalOrders;
    private Long totalCustomers;
    private Long totalProducts;

    private List<ChartData> revenueChart;
    private List<TopProduct> topProducts;
    private List<RecentOrder> recentOrders;

    @Data
    @AllArgsConstructor
    public static class ChartData {
        private String date;
        private Double revenue;
    }

    @Data
    @AllArgsConstructor
    public static class TopProduct {
        private Long productId;
        private String productName;
        private Long totalSold;
    }

    @Data
    @Builder
    public static class RecentOrder {
        private String orderCode;
        private String customerName;
        private Double totalAmount;
        private String status;
        private LocalDateTime createdAt;
    }
}