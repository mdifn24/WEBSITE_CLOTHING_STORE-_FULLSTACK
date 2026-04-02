package com.example.clothing_store_backend.mapper;

import com.example.clothing_store_backend.dto.response.category.CategoryResponse;
import com.example.clothing_store_backend.dto.response.product.ProductImageResponse;
import com.example.clothing_store_backend.dto.response.product.ProductResponse;
import com.example.clothing_store_backend.dto.response.product.ProductVariantResponse;
import com.example.clothing_store_backend.entity.category.Category;
import com.example.clothing_store_backend.entity.product.Product;
import com.example.clothing_store_backend.entity.product.ProductImage;
import com.example.clothing_store_backend.entity.product.ProductVariant;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CatalogMapper {
    CategoryResponse toCategoryResponse(Category category);
    ProductImageResponse toProductImageResponse(ProductImage productImage);
    ProductVariantResponse toProductVariantResponse(ProductVariant productVariant);
    ProductResponse toProductResponse(Product product);
}