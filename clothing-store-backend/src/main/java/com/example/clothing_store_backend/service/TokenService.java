package com.example.clothing_store_backend.service;

import com.example.clothing_store_backend.entity.auth.RefreshToken;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.entity.auth.VerificationToken;
import com.example.clothing_store_backend.repository.auth.RefreshTokenRepository;
import com.example.clothing_store_backend.repository.user.UserRepository;
import com.example.clothing_store_backend.repository.auth.VerificationTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final VerificationTokenRepository verificationTokenRepository;
    private final UserRepository userRepository;

    @Value("${app.jwt.refresh-expiration-ms}")
    private Long refreshTokenDurationMs;

    @Transactional
    public RefreshToken createRefreshToken(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Tìm token cũ của user, nếu có thì dùng lại để cập nhật, nếu không có thì tạo mới Object
        RefreshToken refreshToken = refreshTokenRepository.findByUser(user)
                .orElse(new RefreshToken());

        // Cập nhật thông tin mới
        refreshToken.setUser(user);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenDurationMs));

        // Lưu xuống DB (Hibernate sẽ tự hiểu là UPDATE nếu đã có ID, và INSERT nếu chưa có ID)
        return refreshTokenRepository.save(refreshToken);
    }
    public RefreshToken verifyRefreshTokenExpiration(RefreshToken token) {
        if (token.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshTokenRepository.delete(token);
            throw new RuntimeException("Refresh token was expired. Please make a new signin request");
        }
        return token;
    }

    @Transactional
    public VerificationToken createVerificationToken(User user) {
        VerificationToken verificationToken = VerificationToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusSeconds(86400)) // Hết hạn sau 24h
                .build();
        return verificationTokenRepository.save(verificationToken);
    }
}