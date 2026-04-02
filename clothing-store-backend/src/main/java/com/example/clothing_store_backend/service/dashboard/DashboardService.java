package com.example.clothing_store_backend.service.dashboard;

import com.example.clothing_store_backend.dto.response.dashboard.DashboardResponse;
import com.example.clothing_store_backend.dto.response.dashboard.TopProductProjection;
import com.example.clothing_store_backend.entity.order.Order;
import com.example.clothing_store_backend.repository.order.OrderRepository;
import com.example.clothing_store_backend.repository.order.OrderDetailRepository;
import com.example.clothing_store_backend.repository.product.ProductRepository;
import com.example.clothing_store_backend.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboardData() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();

        // 1. Doanh thu hôm nay
        LocalDateTime startOfToday = today.atStartOfDay();
        LocalDateTime endOfToday = today.atTime(LocalTime.MAX);
        Double revenueToday = orderRepository.calculateRevenueBetween(startOfToday, endOfToday);

        // 2. Doanh thu tháng này
        LocalDateTime startOfMonth = YearMonth.from(today).atDay(1).atStartOfDay();
        LocalDateTime endOfMonth = YearMonth.from(today).atEndOfMonth().atTime(LocalTime.MAX);
        Double revenueThisMonth = orderRepository.calculateRevenueBetween(startOfMonth, endOfMonth);

        // 3. Biểu đồ doanh thu 7 ngày gần nhất (Bao gồm cả hôm nay)
        List<DashboardResponse.ChartData> chartDataList = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            Double dailyRev = orderRepository.calculateRevenueBetween(date.atStartOfDay(), date.atTime(LocalTime.MAX));
            // Format ngày "dd/MM" cho biểu đồ đẹp hơn
            String dateLabel = String.format("%02d/%02d", date.getDayOfMonth(), date.getMonthValue());
            chartDataList.add(new DashboardResponse.ChartData(dateLabel, dailyRev));
        }

        // 4. Top 5 Sản phẩm bán chạy
        List<TopProductProjection> topProjections = orderDetailRepository.getTopSellingProducts(PageRequest.of(0, 5)).getContent();
        List<DashboardResponse.TopProduct> topProducts = topProjections.stream()
                .map(p -> new DashboardResponse.TopProduct(p.getProductId(), p.getProductName(), p.getTotalSold()))
                .collect(Collectors.toList());

        // 5. 5 Đơn hàng gần đây nhất
        List<Order> recentOrdersList = orderRepository.findAll(PageRequest.of(0, 5, Sort.by("createdAt").descending())).getContent();
        List<DashboardResponse.RecentOrder> recentOrders = recentOrdersList.stream()
                .map(o -> DashboardResponse.RecentOrder.builder()
                        .orderCode(o.getCode())
                        .customerName(o.getCustomerName()) // ĐÃ SỬA DÒNG NÀY
                        .totalAmount(o.getTotalAmount().doubleValue()) // ĐÃ SỬA: Ép kiểu BigDecimal sang Double
                        .status(o.getStatus().name())
                        .createdAt(o.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        // Tổng hợp Response
        return DashboardResponse.builder()
                .revenueToday(revenueToday)
                .revenueThisMonth(revenueThisMonth)
                .totalOrders(orderRepository.count())
                .totalCustomers(userRepository.count()) // Có thể filter count riêng Role USER nếu cần
                .totalProducts(productRepository.count())
                .revenueChart(chartDataList)
                .topProducts(topProducts)
                .recentOrders(recentOrders)
                .build();
    }
}