package com.example.clothing_store_backend.mapper;

import com.example.clothing_store_backend.dto.response.category.CategoryResponse;
import com.example.clothing_store_backend.entity.category.Category;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CategoryMapper {
    CategoryResponse toCategoryResponse(Category category);
}