package com.example.clothing_store_backend.dto.request.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@Data
public class ReviewRequest {
    @NotNull(message = "ID Sản phẩm không được để trống")
    private Long productId;

    @NotNull(message = "Mã đơn hàng không được để trống")
    private String orderCode;

    @Min(value = 1, message = "Đánh giá tối thiểu 1 sao")
    @Max(value = 5, message = "Đánh giá tối đa 5 sao")
    private int rating;

    private String title;

    @NotBlank(message = "Nội dung không được để trống")
    @Size(min = 10, message = "Nội dung bình luận phải có tối thiểu 10 ký tự")
    private String content;

    // ĐỔI SANG MULTIPARTFILE ĐỂ UPLOAD TRỰC TIẾP TỪ MÁY
    @Size(max = 5, message = "Chỉ được tải lên tối đa 5 ảnh")
    private List<MultipartFile> imageFiles;
}