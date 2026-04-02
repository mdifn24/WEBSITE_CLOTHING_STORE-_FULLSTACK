package com.example.clothing_store_backend.service.review;

import com.example.clothing_store_backend.dto.request.review.AdminReviewRejectRequest;
import com.example.clothing_store_backend.dto.request.review.ReviewRequest;
import com.example.clothing_store_backend.dto.response.NotificationResponse;
import com.example.clothing_store_backend.dto.response.review.ReviewResponse;
import com.example.clothing_store_backend.entity.order.Order;
import com.example.clothing_store_backend.entity.product.Product;
import com.example.clothing_store_backend.entity.review.Review;
import com.example.clothing_store_backend.entity.review.ReviewImage;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.enums.OrderStatus;
import com.example.clothing_store_backend.enums.ReviewStatus;
import com.example.clothing_store_backend.repository.order.OrderRepository;
import com.example.clothing_store_backend.repository.product.ProductRepository;
import com.example.clothing_store_backend.repository.review.ReviewImageRepository;
import com.example.clothing_store_backend.repository.review.ReviewRepository;
import com.example.clothing_store_backend.repository.user.UserRepository;
import com.example.clothing_store_backend.service.CloudinaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReviewImageRepository reviewImageRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;
    private final SimpMessagingTemplate messagingTemplate;

    // ==========================================
    // 1. CUSTOMER LOGIC
    // ==========================================

    @Transactional
    public ReviewResponse createReview(ReviewRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Không tìm thấy User"));

        Order order = orderRepository.findByCode(request.getOrderCode())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Bạn không có quyền đánh giá đơn hàng này");
        }

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new RuntimeException("Chỉ được đánh giá sau khi đơn hàng giao thành công!");
        }

        long daysBetween = ChronoUnit.DAYS.between(order.getUpdatedAt(), LocalDateTime.now());
        if (daysBetween > 30) {
            throw new RuntimeException("Đã quá hạn 30 ngày để đánh giá sản phẩm này.");
        }

        boolean hasBoughtProduct = order.getOrderDetails().stream()
                .anyMatch(detail -> detail.getProductVariant().getProduct().getId().equals(product.getId()));
        if (!hasBoughtProduct) {
            throw new RuntimeException("Bạn không mua sản phẩm này trong đơn hàng này!");
        }

        if (reviewRepository.existsByUserIdAndProductIdAndOrderId(user.getId(), product.getId(), order.getId())) {
            throw new RuntimeException("Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi!");
        }

        Review review = Review.builder()
                .user(user)
                .product(product)
                .order(order)
                .rating(request.getRating())
                .title(request.getTitle())
                .content(request.getContent())
                .status(ReviewStatus.PENDING)
                .build();

        List<ReviewImage> images = new ArrayList<>();
        if (request.getImageFiles() != null && !request.getImageFiles().isEmpty()) {
            for (org.springframework.web.multipart.MultipartFile file : request.getImageFiles()) {
                try {
                    Map<String, String> uploadResult = cloudinaryService.uploadImage(file, "reviews");
                    String url = uploadResult.get("url");
                    images.add(ReviewImage.builder().review(review).imageUrl(url).build());
                } catch (java.io.IOException e) {
                    throw new RuntimeException("Lỗi trong quá trình tải ảnh lên Cloudinary", e);
                }
            }
        }
        review.setImages(images);

        Review savedReview = reviewRepository.save(review);
        messagingTemplate.convertAndSend("/topic/admin/notifications",
                NotificationResponse.builder()
                        .type("REVIEW")
                        .title("Đánh giá mới!")
                        .message("Một đánh giá " + review.getRating() + " sao đang chờ bạn duyệt.")
                        .link("/admin/reviews")
                        .build()
        );
        return mapToResponse(savedReview);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponse> getMyReviews(Pageable pageable) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        return reviewRepository.findByUserId(user.getId(), pageable).map(this::mapToResponse);
    }

    // ==========================================
    // 2. PUBLIC LOGIC
    // ==========================================
    @Transactional(readOnly = true)
    public Page<ReviewResponse> getApprovedReviewsForProduct(Long productId, Pageable pageable) {
        return reviewRepository.findByProductIdAndStatus(productId, ReviewStatus.APPROVED, pageable).map(this::mapToResponse);
    }

    // ==========================================
    // 3. ADMIN LOGIC
    // ==========================================

    @Transactional(readOnly = true)
    public Page<ReviewResponse> getAllReviewsForAdmin(ReviewStatus status, String keyword, Pageable pageable) {
        String safeKeyword = (keyword == null) ? "" : keyword.trim();
        return reviewRepository.searchAndFilterReviews(status, safeKeyword, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public ReviewResponse getReviewById(Long id) {
        Review review = reviewRepository.findById(id).orElseThrow(() -> new RuntimeException("Không tìm thấy đánh giá"));
        return mapToResponse(review);
    }

    @Transactional
    public void approveReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId).orElseThrow(() -> new RuntimeException("Không tìm thấy đánh giá"));
        review.setStatus(ReviewStatus.APPROVED);
        review.setRejectReason(null);
        reviewRepository.save(review);
        updateProductAverageRating(review.getProduct());
    }

    @Transactional
    public void rejectReview(Long reviewId, AdminReviewRejectRequest request) {
        Review review = reviewRepository.findById(reviewId).orElseThrow(() -> new RuntimeException("Không tìm thấy đánh giá"));
        review.setStatus(ReviewStatus.REJECTED);
        review.setRejectReason(request.getRejectReason());
        reviewRepository.save(review);
        updateProductAverageRating(review.getProduct());
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId).orElseThrow(() -> new RuntimeException("Không tìm thấy đánh giá"));
        Product product = review.getProduct();
        reviewRepository.delete(review);
        updateProductAverageRating(product);
    }

    private void updateProductAverageRating(Product product) {
        Double avgRating = reviewRepository.calculateAverageRating(product.getId());
        Integer total = reviewRepository.countApprovedReviews(product.getId());

        product.setAverageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0);
        product.setTotalReviews(total != null ? total : 0);

        productRepository.save(product);
    }

    private ReviewResponse mapToResponse(Review review) {
        List<String> imageUrls = review.getImages().stream()
                .map(ReviewImage::getImageUrl)
                .toList();

        return ReviewResponse.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .productName(review.getProduct().getName())
                .rating(review.getRating())
                .title(review.getTitle())
                .content(review.getContent())
                .status(review.getStatus().name())
                .authorName(review.getUser().getEmail())
                .rejectReason(review.getRejectReason())
                .imageUrls(imageUrls)
                .createdAt(review.getCreatedAt())
                .build();
    }
}