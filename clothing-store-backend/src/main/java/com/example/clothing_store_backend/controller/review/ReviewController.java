package com.example.clothing_store_backend.controller.review;

import com.example.clothing_store_backend.dto.request.review.ReviewRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.review.ReviewResponse;
import com.example.clothing_store_backend.service.review.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    // Khách hàng gửi Review
    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(@Valid @ModelAttribute ReviewRequest request) {
        ReviewResponse review = reviewService.createReview(request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Gửi đánh giá thành công! Đang chờ quản trị viên duyệt.", review));
    }

    // Khách hàng xem lịch sử Review của chính mình
    @GetMapping("/my-reviews")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getMyReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", reviewService.getMyReviews(pageable)));
    }

    // Public: Ai cũng xem được danh sách review của 1 sản phẩm (Đã duyệt)
    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getProductReviews(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", reviewService.getApprovedReviewsForProduct(productId, pageable)));
    }
}