package com.example.clothing_store_backend.controller.auth;

import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.user.UserProfileResponse;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.mapper.UserMapper;
import com.example.clothing_store_backend.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    // API get profile user
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getCurrentUser() {
        // Lấy thông tin user đang đăng nhập từ Security Context (do JwtFilter set vào)
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User không tồn tại"));

        // Dùng MapStruct để map từ Entity sang DTO
        UserProfileResponse response = userMapper.toUserProfileResponse(user);

        return ResponseEntity.ok(new ApiResponse<>(true, "Lấy thông tin thành công", response));
    }
}