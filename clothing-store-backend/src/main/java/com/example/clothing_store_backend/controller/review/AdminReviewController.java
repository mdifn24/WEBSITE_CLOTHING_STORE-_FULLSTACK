package com.example.clothing_store_backend.controller.review;

import com.example.clothing_store_backend.dto.request.review.AdminReviewRejectRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.review.ReviewResponse;
import com.example.clothing_store_backend.enums.ReviewStatus;
import com.example.clothing_store_backend.service.review.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/reviews")
@RequiredArgsConstructor
public class AdminReviewController {

    private final ReviewService reviewService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getAllReviews(
            @RequestParam(required = false) ReviewStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", reviewService.getAllReviewsForAdmin(status, keyword, pageable)));
    }

    @GetMapping("/{reviewId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ReviewResponse>> getReviewById(@PathVariable Long reviewId) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", reviewService.getReviewById(reviewId)));
    }

    // API approve review
    @PatchMapping("/{reviewId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> approveReview(@PathVariable Long reviewId) {
        reviewService.approveReview(reviewId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã duyệt bài đánh giá. Rating sản phẩm đã được cập nhật!", null));
    }

    // API reject review
    @PatchMapping("/{reviewId}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> rejectReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody AdminReviewRejectRequest request) {
        reviewService.rejectReview(reviewId, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã từ chối đánh giá này.", null));
    }

    // API delete review
    @DeleteMapping("/{reviewId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteReview(@PathVariable Long reviewId) {
        reviewService.deleteReview(reviewId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã xóa vĩnh viễn bài đánh giá.", null));
    }
}