package com.example.clothing_store_backend.service.product;

import com.example.clothing_store_backend.dto.request.product.ProductRequest;
import com.example.clothing_store_backend.dto.request.product.BulkDiscountRequest;
import com.example.clothing_store_backend.dto.response.product.ProductResponse;
import com.example.clothing_store_backend.entity.category.Category;
import com.example.clothing_store_backend.entity.product.Product;
import com.example.clothing_store_backend.entity.product.ProductImage;
import com.example.clothing_store_backend.entity.product.ProductVariant;
import com.example.clothing_store_backend.repository.category.CategoryRepository;
import com.example.clothing_store_backend.repository.product.ProductRepository;
import com.example.clothing_store_backend.repository.product.ProductImageRepository;
import com.example.clothing_store_backend.service.CloudinaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CloudinaryService cloudinaryService;
    private final com.example.clothing_store_backend.mapper.CatalogMapper catalogMapper;
    private final ProductImageRepository productImageRepository;

    @Transactional
    public void createProductWithDetails(ProductRequest request,
                                         MultipartFile avatarFile,
                                         List<MultipartFile> detailFiles) {

        // 1. Kiểm tra mã sản phẩm
        if (productRepository.existsByCode(request.getCode())) {
            throw new RuntimeException("Mã sản phẩm đã tồn tại!");
        }

        // 2. Tìm danh mục
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại!"));

        // 3. Tạo Object Product
        Product product = Product.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
                .basePrice(request.getBasePrice())
                .category(category)
                .build();

        // 4. Xử lý Biến thể (Variants)
        if (request.getVariants() != null) {
            List<ProductVariant> variants = request.getVariants().stream().map(vReq -> {
                // FALLBACK: Nếu biến thể không có giá, lấy basePrice của sản phẩm mẹ
                java.math.BigDecimal variantPrice = (vReq.getPrice() != null && vReq.getPrice().compareTo(java.math.BigDecimal.ZERO) > 0)
                        ? vReq.getPrice()
                        : request.getBasePrice();

                return ProductVariant.builder()
                        .product(product)
                        .color(vReq.getColor())
                        .size(vReq.getSize())
                        .stock(vReq.getStock())
                        .price(variantPrice)
                        .build();
            }).toList();
            product.getVariants().addAll(variants);
        }

        try {
            // 5. Upload Ảnh Đại Diện (Avatar)
            if (avatarFile != null && !avatarFile.isEmpty()) {
                Map<String, String> avatarUpload = cloudinaryService.uploadImage(avatarFile, "product/thumbnails");
                ProductImage avatarImg = ProductImage.builder()
                        .product(product)
                        .imageUrl(avatarUpload.get("url"))
                        .cloudinaryId(avatarUpload.get("publicId"))
                        .isAvatar(true)
                        .build();
                product.getImages().add(avatarImg);
            }

            // 6. Upload Ảnh Chi tiết (Detail Images)
            if (detailFiles != null && !detailFiles.isEmpty()) {
                for (MultipartFile file : detailFiles) {
                    if (!file.isEmpty()) {
                        Map<String, String> detailUpload = cloudinaryService.uploadImage(file, "product/desc_img");
                        ProductImage detailImg = ProductImage.builder()
                                .product(product)
                                .imageUrl(detailUpload.get("url"))
                                .cloudinaryId(detailUpload.get("publicId"))
                                .isAvatar(false)
                                .build();
                        product.getImages().add(detailImg);
                    }
                }
            }
        } catch (IOException e) {
            throw new RuntimeException("Lỗi trong quá trình upload ảnh lên Cloudinary", e);
        }

        // 7. Lưu tất cả vào DB (Nhờ cấu hình CascadeType.ALL ở Entity,
        // lưu Product sẽ tự động lưu Image và Variant đi kèm)
        productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<ProductResponse>
    getProducts(String keyword, Long categoryId, java.math.BigDecimal minPrice, java.math.BigDecimal maxPrice, Boolean isSale, org.springframework.data.domain.Pageable pageable) {

        // TRUYỀN THÊM isSale VÀO PRODUCT SPECIFICATION
        org.springframework.data.jpa.domain.Specification<Product> spec =
                com.example.clothing_store_backend.repository.specification.ProductSpecification.filterProducts(keyword, categoryId, minPrice, maxPrice, isSale);

        return productRepository.findAll(spec, pageable).map(catalogMapper::toProductResponse);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại!"));
        return catalogMapper.toProductResponse(product);
    }

    // --- CÁC HÀM SỬA/XÓA (ADMIN) ---

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new RuntimeException("Sản phẩm không tồn tại!");
        }
        // Nhờ @SQLDelete, nó sẽ tự động update deleted = 1
        productRepository.deleteById(id);
    }


    // 1. SIÊU HÀM PATCH: Gộp chung sửa chữ + đổi avatar + thêm ảnh phụ
    @Transactional
    public ProductResponse updateProduct(
            Long id,
            ProductRequest request,
            MultipartFile avatarFile,
            List<MultipartFile> detailFiles) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại!"));

        // Cập nhật thông tin chữ (Nếu Admin có truyền JSON product)
        if (request != null) {
            if (request.getName() != null) product.setName(request.getName());
            if (request.getDescription() != null) product.setDescription(request.getDescription());
            if (request.getBasePrice() != null) product.setBasePrice(request.getBasePrice());

            if (request.getCategoryId() != null) {
                Category category = categoryRepository.findById(request.getCategoryId())
                        .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại!"));
                product.setCategory(category);
            }
        }

        if (request.getVariants() != null && !request.getVariants().isEmpty()) {
            List<ProductVariant> newVariants = request.getVariants().stream().map(vReq -> {
                // Nếu giá trống thì ăn theo basePrice
                java.math.BigDecimal variantPrice = (vReq.getPrice() != null && vReq.getPrice().compareTo(java.math.BigDecimal.ZERO) > 0)
                        ? vReq.getPrice()
                        : product.getBasePrice();

                return ProductVariant.builder()
                        .product(product)
                        .color(vReq.getColor())
                        .size(vReq.getSize())
                        .stock(vReq.getStock())
                        .price(variantPrice)
                        .build();
            }).toList();

            product.getVariants().addAll(newVariants);
        }

        try {
            // Cập nhật Avatar (Nếu Admin có chọn file avatar mới)
            if (avatarFile != null && !avatarFile.isEmpty()) {
                // Tìm và xóa avatar cũ (Xóa trên mây + Xóa ở DB)
                productImageRepository.findByProductIdAndIsAvatarTrue(id)
                        .ifPresent(oldAvatar -> {
                            cloudinaryService.deleteImage(oldAvatar.getCloudinaryId());
                            productImageRepository.delete(oldAvatar);
                        });

                // Up avatar mới
                Map<String, String> avatarUpload = cloudinaryService.uploadImage(avatarFile, "product/thumbnails");
                ProductImage newAvatarImg = ProductImage.builder()
                        .product(product)
                        .imageUrl(avatarUpload.get("url"))
                        .cloudinaryId(avatarUpload.get("publicId"))
                        .isAvatar(true)
                        .build();
                productImageRepository.save(newAvatarImg);
            }

            // Thêm ảnh phụ (Nếu Admin chọn thêm các ảnh mô tả)
            if (detailFiles != null && !detailFiles.isEmpty()) {
                for (MultipartFile file : detailFiles) {
                    if (!file.isEmpty()) {
                        Map<String, String> detailUpload = cloudinaryService.uploadImage(file, "product/desc_img");
                        ProductImage detailImg = ProductImage.builder()
                                .product(product)
                                .imageUrl(detailUpload.get("url"))
                                .cloudinaryId(detailUpload.get("publicId"))
                                .isAvatar(false)
                                .build();
                        productImageRepository.save(detailImg);
                    }
                }
            }
        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi upload ảnh cập nhật", e);
        }

        return catalogMapper.toProductResponse(productRepository.save(product));
    }

    // 2. HÀM XÓA ẢNH LẺ: Dùng khi Admin muốn xóa bớt 1 ảnh phụ bị xấu
    @Transactional
    public void deleteProductImage(Long imageId) {
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy ảnh này!"));

        if (image.isAvatar()) {
            throw new RuntimeException("Không thể xóa ảnh đại diện bằng chức năng này!");
        }

        cloudinaryService.deleteImage(image.getCloudinaryId());
        productImageRepository.delete(image);
    }


    // 1. ÁP DỤNG GIẢM GIÁ HÀNG LOẠT
    @Transactional
    public void applyBulkDiscount(BulkDiscountRequest request) {
        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new RuntimeException("Ngày bắt đầu không thể sau ngày kết thúc!");
        }

        List<Product> productsToUpdate = new java.util.ArrayList<>();

        // Ưu tiên 1: Theo danh sách ID cụ thể
        if (request.getProductIds() != null && !request.getProductIds().isEmpty()) {
            productsToUpdate = productRepository.findAllById(request.getProductIds());
        }
        // Ưu tiên 2: Theo Danh mục
        else if (request.getCategoryId() != null) {
            productsToUpdate = productRepository.findByCategoryId(request.getCategoryId());
        } else {
            throw new RuntimeException("Vui lòng chọn sản phẩm hoặc danh mục để giảm giá.");
        }

        for (Product p : productsToUpdate) {
            p.setDiscountType(request.getDiscountType());
            p.setDiscountValue(request.getDiscountValue());
            p.setSaleStartDate(request.getStartDate());
            p.setSaleEndDate(request.getEndDate());
        }

        productRepository.saveAll(productsToUpdate);
    }

    // 2. GỠ BỎ GIẢM GIÁ SỚM (Nếu Admin muốn dừng Sale trước hạn)
    @Transactional
    public void removeBulkDiscount(java.util.List<Long> productIds, Long categoryId) {
        List<Product> productsToUpdate = new java.util.ArrayList<>();

        if (productIds != null && !productIds.isEmpty()) {
            productsToUpdate = productRepository.findAllById(productIds);
        } else if (categoryId != null) {
            productsToUpdate = productRepository.findByCategoryId(categoryId);
        }

        for (Product p : productsToUpdate) {
            p.setDiscountType(null);
            p.setDiscountValue(null);
            p.setSaleStartDate(null);
            p.setSaleEndDate(null);
        }

        productRepository.saveAll(productsToUpdate);
    }
}