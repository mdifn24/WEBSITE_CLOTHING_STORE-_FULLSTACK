package com.example.clothing_store_backend.mapper;

import com.example.clothing_store_backend.dto.response.user.UserProfileResponse;
import com.example.clothing_store_backend.entity.user.User;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

// unmappedTargetPolicy = IGNORE giúp bỏ qua cảnh báo nếu Entity và DTO không khớp 100% số trường
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface UserMapper {

    UserProfileResponse toUserProfileResponse(User user);
}