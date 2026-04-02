package com.example.clothing_store_backend.service.order;

import com.example.clothing_store_backend.dto.response.NotificationResponse;
import com.example.clothing_store_backend.dto.response.order.OrderResponse;
import com.example.clothing_store_backend.dto.response.order.OrderDetailResponse;
import com.example.clothing_store_backend.dto.response.product.ProductVariantResponse;
import java.util.stream.Collectors;
import com.example.clothing_store_backend.dto.request.order.CheckoutRequest;
import com.example.clothing_store_backend.entity.cart.Cart;
import com.example.clothing_store_backend.entity.cart.CartItem;
import com.example.clothing_store_backend.entity.order.Order;
import com.example.clothing_store_backend.entity.order.OrderDetail;
import com.example.clothing_store_backend.entity.product.ProductVariant;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.entity.voucher.UserVoucher;
import com.example.clothing_store_backend.entity.voucher.Voucher;
import com.example.clothing_store_backend.enums.OrderStatus;
import com.example.clothing_store_backend.enums.PaymentStatus;
import com.example.clothing_store_backend.repository.cart.CartRepository;
import com.example.clothing_store_backend.repository.order.OrderDetailRepository;
import com.example.clothing_store_backend.repository.order.OrderRepository;
import com.example.clothing_store_backend.repository.product.ProductRepository;
import com.example.clothing_store_backend.repository.product.ProductVariantRepository;
import com.example.clothing_store_backend.repository.review.ReviewRepository;
import com.example.clothing_store_backend.repository.user.UserRepository;
import com.example.clothing_store_backend.repository.voucher.UserVoucherRepository;
import com.example.clothing_store_backend.service.EmailService;
import com.example.clothing_store_backend.service.voucher.VoucherService;
import com.example.clothing_store_backend.service.cart.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final CartRepository cartRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;
    private final VoucherService voucherService;
    private final UserVoucherRepository userVoucherRepository;
    private final CartService cartService;
    private final EmailService emailService;
    private final SimpMessagingTemplate messagingTemplate;
    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;

    @Transactional
    public OrderResponse createOrder(String sessionId, CheckoutRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        boolean isGuest = (email == null || email.equals("anonymousUser"));

        Cart cart;
        User user = null;
        if (!isGuest) {
            user = userRepository.findByEmail(email).orElseThrow();
            cart = cartRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Giỏ hàng trống!"));
        } else {
            cart = cartRepository.findBySessionId(sessionId)
                    .orElseThrow(() -> new RuntimeException("Giỏ hàng trống!"));
        }

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Giỏ hàng của bạn đang trống!");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderDetail> orderDetails = new ArrayList<>();

        for (CartItem item : cart.getItems()) {
            ProductVariant variant = item.getProductVariant();
            if (variant.getStock() < item.getQuantity()) {
                throw new RuntimeException("Sản phẩm " + variant.getProduct().getName() + " chỉ còn " + variant.getStock() + " chiếc!");
            }
            variant.setStock(variant.getStock() - item.getQuantity());
            variantRepository.save(variant);

            BigDecimal priceAtPurchase = variant.getDiscountedPrice();
            BigDecimal itemTotal = priceAtPurchase.multiply(new BigDecimal(item.getQuantity()));
            totalAmount = totalAmount.add(itemTotal);

            OrderDetail detail = OrderDetail.builder()
                    .productVariant(variant)
                    .quantity(item.getQuantity())
                    .priceAtPurchase(priceAtPurchase)
                    .build();
            orderDetails.add(detail);
        }

        BigDecimal discountAmount = BigDecimal.ZERO;
        Voucher appliedVoucher = null;

        if (request.getVoucherCode() != null && !request.getVoucherCode().trim().isEmpty()) {
            if (isGuest) throw new RuntimeException("Vui lòng đăng nhập để sử dụng Mã giảm giá!");
            discountAmount = voucherService.calculateVoucherDiscount(email, request.getVoucherCode(), totalAmount);
            UserVoucher userVoucher = userVoucherRepository.findByUserIdAndVoucherCode(user.getId(), request.getVoucherCode()).orElseThrow();
            userVoucher.setUsed(true);
            userVoucher.setUsedAt(java.time.LocalDateTime.now());
            userVoucherRepository.save(userVoucher);
            appliedVoucher = userVoucher.getVoucher();
        }

        Order order = Order.builder()
                .code("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .user(user)
                .customerName(request.getCustomerName())
                .customerPhone(request.getCustomerPhone())
                .customerEmail(request.getCustomerEmail())
                .shippingAddress(request.getShippingAddress())
                .note(request.getNote())
                .paymentMethod(request.getPaymentMethod())
                .status(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.UNPAID)
                .totalAmount(totalAmount)
                .discountAmount(discountAmount)
                .finalAmount(totalAmount.subtract(discountAmount).max(BigDecimal.ZERO))
                .voucher(appliedVoucher)
                .build();

        for (OrderDetail detail : orderDetails) {
            detail.setOrder(order);
        }
        order.setOrderDetails(orderDetails);

        Order savedOrder = orderRepository.save(order);
        cartService.clearCart(sessionId);

        // --- GỬI EMAIL CHUẨN XÁC YÊU CẦU ---
        // Lấy email account trước, nếu account không có (khách vãng lai) thì lấy email nhập trong form
        String emailToSend = (user != null && user.getEmail() != null) ? user.getEmail() : request.getCustomerEmail();
        if (emailToSend != null && !emailToSend.trim().isEmpty()) {
            emailService.sendOrderConfirmationEmail(emailToSend, savedOrder.getCode(), savedOrder.getFinalAmount());
        }

        messagingTemplate.convertAndSend("/topic/admin/notifications",
                NotificationResponse.builder()
                        .type("ORDER")
                        .title("Đơn hàng mới!")
                        .message("Khách hàng " + savedOrder.getCustomerName() + " vừa đặt đơn " + savedOrder.getCode())
                        .link("/admin/orders/" + savedOrder.getCode())
                        .build()
        );
        return mapToOrderResponse(savedOrder);
    }

    // ==========================================
    // --- HÀM MỚI: CẬP NHẬT KẾT QUẢ VNPAY ---
    // ==========================================
    @Transactional
    public void processVNPayCallback(String orderCode, boolean isSuccess) {
        Order order = orderRepository.findByCode(orderCode)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng: " + orderCode));

        if (isSuccess) {
            order.setPaymentStatus(PaymentStatus.PAID);
            // Đã thanh toán thì auto xác nhận luôn
            order.setStatus(OrderStatus.CONFIRMED);
        } else {
            // Thanh toán xịt -> Hủy đơn và trả lại tồn kho
            order.setPaymentStatus(PaymentStatus.UNPAID);
            order.setStatus(OrderStatus.CANCELLED);
            order.setCancelReason("Thanh toán VNPay thất bại hoặc bị hủy");

            for (OrderDetail detail : order.getOrderDetails()) {
                ProductVariant variant = detail.getProductVariant();
                variant.setStock(variant.getStock() + detail.getQuantity());
                variantRepository.save(variant);
            }
        }
        orderRepository.save(order);
    }

    // ==========================================
    // CÁC HÀM DÀNH CHO CUSTOMER (KHÁCH HÀNG)
    // ==========================================

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<OrderResponse> getMyOrders(org.springframework.data.domain.Pageable pageable) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Vui lòng đăng nhập!"));

        try {
            // Ép thực thi map để bắt lỗi
            return orderRepository.findByUserId(user.getId(), pageable).map(this::mapToOrderResponse);
        } catch (Exception e) {
            // DÒNG NÀY SẼ VẠCH TRẦN THỦ PHẠM LÀM CRASH BACKEND CỦA BẠN
            e.printStackTrace();
            throw new RuntimeException("Lỗi khi load danh sách đơn hàng: " + e.getMessage());
        }
    }

    // ĐÃ FIX: Thêm hàm lấy chi tiết đơn hàng an toàn (Chống IDOR)
    @Transactional(readOnly = true)
    public OrderResponse getMyOrderByCode(String code) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Vui lòng đăng nhập!"));

        Order order = orderRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));

        // BẢO MẬT: Kiểm tra xem đơn hàng này có đúng là của user đang đăng nhập không
        if (order.getUser() == null || !order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Bạn không có quyền xem đơn hàng này!");
        }

        return mapToOrderResponse(order);
    }

    @Transactional
    public void cancelOrder(String orderCode, String reason) {
        Order order = orderRepository.findByCode(orderCode).orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));

        // Chỉ được hủy khi PENDING (Chờ xác nhận)
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new RuntimeException("Không thể hủy đơn hàng ở trạng thái: " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelReason(reason);
        restoreStock(order); // TRẢ LẠI TỒN KHO!
        orderRepository.save(order);
    }

    @Transactional
    public void requestReturn(String orderCode, String reason) {
        Order order = orderRepository.findByCode(orderCode).orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));

        // Chỉ được yêu cầu trả khi đã DELIVERED (Giao thành công)
        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new RuntimeException("Chỉ được trả hàng khi đơn đã giao thành công!");
        }

        order.setStatus(OrderStatus.RETURN_REQUESTED);
        order.setCancelReason(reason);
        orderRepository.save(order);
    }

    // ==========================================
    // CÁC HÀM DÀNH CHO ADMIN
    // ==========================================

    // HÀM MAPPER (Chống lỗi ByteBuddyInterceptor)
    // HÀM MAPPER
    private OrderResponse mapToOrderResponse(Order order) {
        // Lấy ID của User để check xem họ đã review chưa (Cẩn thận khách vãng lai user = null)
        Long userId = order.getUser() != null ? order.getUser().getId() : null;

        List<OrderDetailResponse> detailResponses = order.getOrderDetails().stream().map(detail -> {
            ProductVariantResponse variantRes = new ProductVariantResponse();
            variantRes.setId(detail.getProductVariant().getId());
            variantRes.setColor(detail.getProductVariant().getColor());
            variantRes.setSize(detail.getProductVariant().getSize());
            variantRes.setStock(detail.getProductVariant().getStock());
            variantRes.setPrice(detail.getProductVariant().getPrice());

            // 1. LẤY PRODUCT ID & NAME TỪ VARIANT
            Long pId = detail.getProductVariant().getProduct().getId();
            String pName = detail.getProductVariant().getProduct().getName();

            // 2. KIỂM TRA XEM ĐÃ ĐÁNH GIÁ CHƯA (Chỉ check khi đơn đã giao)
            boolean isReviewed = false;
            if (userId != null && order.getStatus() == OrderStatus.DELIVERED) {
                isReviewed = reviewRepository.existsByUserIdAndProductIdAndOrderId(userId, pId, order.getId());
            }

            return OrderDetailResponse.builder()
                    .id(detail.getId())
                    .productVariant(variantRes)
                    .quantity(detail.getQuantity())
                    .priceAtPurchase(detail.getPriceAtPurchase())
                    .productId(pId)           // Map productId xuống
                    .productName(pName)       // Map productName xuống
                    .isReviewed(isReviewed)   // Map trạng thái review xuống
                    .build();
        }).collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .code(order.getCode())
                // ... (Giữ nguyên các map thuộc tính của order. Không đổi gì cả)
                .customerName(order.getCustomerName())
                .customerPhone(order.getCustomerPhone())
                .customerEmail(order.getCustomerEmail())
                .shippingAddress(order.getShippingAddress())
                .totalAmount(order.getTotalAmount())
                .discountAmount(order.getDiscountAmount())
                .finalAmount(order.getFinalAmount())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .note(order.getNote())
                .cancelReason(order.getCancelReason())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .orderDetails(detailResponses)
                .build();
    }

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<OrderResponse> getAllOrders(OrderStatus status, String keyword, org.springframework.data.domain.Pageable pageable) {
        // FIX LỖI 400 SQL Server: Đảm bảo keyword không bao giờ bị null khi đưa vào truy vấn
        String safeKeyword = (keyword == null) ? "" : keyword.trim();
        return orderRepository.searchAndFilterOrders(status, safeKeyword, pageable).map(this::mapToOrderResponse);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderByCode(String code) {
        Order order = orderRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng: " + code));
        return mapToOrderResponse(order);
    }

    @Transactional
    public void updateOrderStatus(String orderCode, OrderStatus newStatus) {
        Order order = orderRepository.findByCode(orderCode).orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));
        OrderStatus currentStatus = order.getStatus();

        // 1
        if (currentStatus == OrderStatus.CANCELLED || currentStatus == OrderStatus.RETURN_APPROVED) {
            throw new RuntimeException("Đơn hàng đã đóng, không thể thay đổi trạng thái!");
        }

        // 2. Logic kiểm tra luồng tuần tự (Sequential Flow)
        boolean isValidTransition = false;
        switch (currentStatus) {
            case PENDING:
                isValidTransition = (newStatus == OrderStatus.CONFIRMED || newStatus == OrderStatus.CANCELLED);
                break;
            case CONFIRMED:
                isValidTransition = (newStatus == OrderStatus.PROCESSING || newStatus == OrderStatus.CANCELLED);
                break;
            case PROCESSING:
                isValidTransition = (newStatus == OrderStatus.SHIPPING);
                break;
            case SHIPPING:
                // Nếu giao thất bại, có thể chuyển sang CANCELLED
                isValidTransition = (newStatus == OrderStatus.DELIVERED || newStatus == OrderStatus.CANCELLED);
                break;
            case DELIVERED:
                isValidTransition = (newStatus == OrderStatus.RETURN_REQUESTED);
                break;
            case RETURN_REQUESTED:
                // Trả về DELIVERED nghĩa là Admin từ chối trả hàng
                isValidTransition = (newStatus == OrderStatus.RETURN_APPROVED || newStatus == OrderStatus.DELIVERED);
                break;
            default:
                break;
        }

        if (!isValidTransition) {
            throw new RuntimeException("Chuyển trạng thái không hợp lệ! Không thể chuyển từ " + currentStatus + " sang " + newStatus);
        }

        if (newStatus == OrderStatus.CANCELLED || newStatus == OrderStatus.RETURN_APPROVED) {
            restoreStock(order);

            // Nếu là TRẢ HÀNG (nghĩa là trước đó đã giao thành công và đã cộng lượt bán) -> Phải TRỪ lại lượt bán
            if (newStatus == OrderStatus.RETURN_APPROVED) {
                for (OrderDetail detail : order.getOrderDetails()) {
                    com.example.clothing_store_backend.entity.product.Product product = detail.getProductVariant().getProduct();
                    int currentSold = product.getSoldQuantity() != null ? product.getSoldQuantity() : 0;
                    product.setSoldQuantity(Math.max(0, currentSold - detail.getQuantity()));
                    productRepository.save(product);
                }
            }
        }

        // CHỐT CHẶT 2: Xử lý khi GIAO HÀNG THÀNH CÔNG
        if (newStatus == OrderStatus.DELIVERED) {
            // Tự động chuyển thành Đã thanh toán nếu là đơn COD
            if (order.getPaymentMethod() == com.example.clothing_store_backend.enums.PaymentMethod.COD) {
                order.setPaymentStatus(PaymentStatus.PAID);
            }

            // TỰ ĐỘNG CỘNG LƯỢT BÁN CHO SẢN PHẨM MẸ
            for (OrderDetail detail : order.getOrderDetails()) {
                com.example.clothing_store_backend.entity.product.Product product = detail.getProductVariant().getProduct();
                int currentSold = product.getSoldQuantity() != null ? product.getSoldQuantity() : 0;
                product.setSoldQuantity(currentSold + detail.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(newStatus);
        orderRepository.save(order);
    }

    // ==========================================
    // HÀM HELPER: CỘNG LẠI TỒN KHO KHI HỦY/TRẢ
    // ==========================================
    private void restoreStock(Order order) {
        for (OrderDetail detail : order.getOrderDetails()) {
            ProductVariant variant = detail.getProductVariant();
            variant.setStock(variant.getStock() + detail.getQuantity());
            variantRepository.save(variant);
        }
    }

    // 3. THÊM MỚI: ROBOT TỰ ĐỘNG HỦY ĐƠN VNPAY RÁC (Giam kho)
    // Cứ 1 phút chạy quét 1 lần
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void autoCancelExpiredVNPayOrders() {
        // Mốc thời gian: 15 phút trước
        java.time.LocalDateTime cutoff = java.time.LocalDateTime.now().minusMinutes(15);

        // Tìm các đơn PENDING, VNPAY, và tạo trước mốc 15 phút
        List<Order> expiredOrders = orderRepository.findByStatusAndPaymentMethodAndCreatedAtBefore(
                OrderStatus.PENDING,
                com.example.clothing_store_backend.enums.PaymentMethod.VNPAY,
                cutoff
        );

        for (Order order : expiredOrders) {
            order.setStatus(OrderStatus.CANCELLED);
            order.setPaymentStatus(PaymentStatus.UNPAID);
            order.setCancelReason("Hệ thống tự động hủy: Quá thời gian thanh toán VNPay (15 phút)");
            restoreStock(order); // Nhả tồn kho cho khách khác mua
        }

        if (!expiredOrders.isEmpty()) {
            orderRepository.saveAll(expiredOrders);
            System.out.println("🤖 Đã tự động hủy và hoàn kho " + expiredOrders.size() + " đơn hàng VNPay quá hạn.");
        }
    }

    private void restoreVoucher(Order order) {
        if (order.getVoucher() != null && order.getUser() != null) {
            userVoucherRepository.findByUserIdAndVoucherCode(order.getUser().getId(), order.getVoucher().getCode())
                    .ifPresent(uv -> {
                        uv.setUsed(false);
                        uv.setUsedAt(null);
                        userVoucherRepository.save(uv);
                    });
        }
    }
}