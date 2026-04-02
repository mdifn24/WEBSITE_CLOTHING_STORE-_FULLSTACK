package com.example.clothing_store_backend.controller.auth;

import com.example.clothing_store_backend.dto.request.auth.AdminLoginRequest;
import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.auth.AuthResponse;
import com.example.clothing_store_backend.service.auth.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.clothing_store_backend.service.user.UserService;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminAuthController {

    private final AuthService authService;
    private final UserService userService;

    // API login admin
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginAdmin(@Valid @RequestBody AdminLoginRequest request) {
        AuthResponse response = authService.loginAdminWith2FA(request.getEmail(), request.getPassword(), request.getTotpCode());
        return ResponseEntity.ok(new ApiResponse<>(true, "Admin đăng nhập thành công", response));
    }

}