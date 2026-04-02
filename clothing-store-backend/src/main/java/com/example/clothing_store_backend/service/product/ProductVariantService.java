package com.example.clothing_store_backend.service.product;

import com.example.clothing_store_backend.dto.request.product.ProductVariantRequest;
import com.example.clothing_store_backend.dto.response.product.ProductVariantResponse;
import com.example.clothing_store_backend.entity.product.Product;
import com.example.clothing_store_backend.entity.product.ProductVariant;
import com.example.clothing_store_backend.mapper.CatalogMapper;
import com.example.clothing_store_backend.repository.product.ProductRepository;
import com.example.clothing_store_backend.repository.product.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductVariantService {

    private final ProductVariantRepository productVariantRepository;
    private final ProductRepository productRepository;
    private final CatalogMapper catalogMapper;

    // 1. THÊM BIẾN THỂ MỚI CHO SẢN PHẨM ĐÃ CÓ
    @Transactional
    public ProductVariantResponse addVariant(Long productId, ProductVariantRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại!"));

        // Check trùng lặp Màu & Size
        if (productVariantRepository.existsByProductIdAndColorAndSize(productId, request.getColor(), request.getSize())) {
            throw new RuntimeException("Biến thể Màu: " + request.getColor() + ", Size: " + request.getSize() + " đã tồn tại!");
        }

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .color(request.getColor())
                .size(request.getSize())
                .stock(request.getStock())
                .price(request.getPrice())
                .build();

        return catalogMapper.toProductVariantResponse(productVariantRepository.save(variant));
    }

    // 2. SỬA BIẾN THỂ (Cập nhật Tồn kho, Giá, Màu, Size)
    @Transactional
    public ProductVariantResponse updateVariant(Long variantId, ProductVariantRequest request) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Biến thể không tồn tại!"));

        // Nếu Admin đổi Màu hoặc Size, phải kiểm tra xem có bị trùng với biến thể khác của áo này không
        if (!variant.getColor().equals(request.getColor()) || !variant.getSize().equals(request.getSize())) {
            if (productVariantRepository.existsByProductIdAndColorAndSize(variant.getProduct().getId(), request.getColor(), request.getSize())) {
                throw new RuntimeException("Biến thể Màu: " + request.getColor() + ", Size: " + request.getSize() + " đã tồn tại!");
            }
        }

        variant.setColor(request.getColor());
        variant.setSize(request.getSize());
        variant.setStock(request.getStock());
        variant.setPrice(request.getPrice());

        return catalogMapper.toProductVariantResponse(productVariantRepository.save(variant));
    }

    // 3. XÓA BIẾN THỂ
    @Transactional
    public void deleteVariant(Long variantId) {
        if (!productVariantRepository.existsById(variantId)) {
            throw new RuntimeException("Biến thể không tồn tại!");
        }
        productVariantRepository.deleteById(variantId);
    }
}