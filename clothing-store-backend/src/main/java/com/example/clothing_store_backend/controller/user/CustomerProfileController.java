package com.example.clothing_store_backend.controller.user;

import com.example.clothing_store_backend.dto.request.user.AddressRequest;
import com.example.clothing_store_backend.dto.request.user.ProfileUpdateRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.user.UserProfileResponse;
import com.example.clothing_store_backend.entity.user.Address;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.service.user.CustomerProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class CustomerProfileController {

    private final CustomerProfileService profileService;

    @GetMapping
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile() {
        User user = profileService.getMyProfile();
        // BẢO MẬT: Map sang DTO để không lộ mật khẩu và thông tin nhạy cảm
        UserProfileResponse response = UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", response));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<User>> updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật thông tin thành công", profileService.updateProfile(request)));
    }

    // --- QUẢN LÝ ĐỊA CHỈ ---
    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<Address>>> getAddresses() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", profileService.getMyAddresses()));
    }

    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<Address>> addAddress(@Valid @RequestBody AddressRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thêm địa chỉ thành công", profileService.addAddress(request)));
    }

    // ĐÃ FIX: Thêm API Sửa địa chỉ
    @PutMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<Address>> updateAddress(@PathVariable Long id, @Valid @RequestBody AddressRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Cập nhật địa chỉ thành công", profileService.updateAddress(id, request)));
    }

    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<String>> deleteAddress(@PathVariable Long id) {
        profileService.deleteAddress(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Đã xóa địa chỉ", null));
    }
}