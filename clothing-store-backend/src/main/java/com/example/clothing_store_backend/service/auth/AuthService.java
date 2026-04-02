package com.example.clothing_store_backend.service.auth;

import com.example.clothing_store_backend.dto.request.auth.RegisterRequest;
import com.example.clothing_store_backend.dto.response.auth.AuthResponse;
import com.example.clothing_store_backend.entity.auth.PasswordResetToken;
import com.example.clothing_store_backend.entity.auth.RefreshToken;
import com.example.clothing_store_backend.entity.auth.Role;
import com.example.clothing_store_backend.entity.auth.VerificationToken;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.repository.user.UserRepository;
import com.example.clothing_store_backend.repository.auth.PasswordResetTokenRepository;
import com.example.clothing_store_backend.repository.auth.RefreshTokenRepository;
import com.example.clothing_store_backend.repository.auth.VerificationTokenRepository;
import com.example.clothing_store_backend.security.JwtTokenProvider;
import com.example.clothing_store_backend.service.EmailService;
import com.example.clothing_store_backend.service.TokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;
    private final TokenService tokenService;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenRepository refreshTokenRepository;
    private final VerificationTokenRepository verificationTokenRepository;
    private final com.warrenstrange.googleauth.GoogleAuthenticator gAuth = new com.warrenstrange.googleauth.GoogleAuthenticator();
    private final PasswordResetTokenRepository passwordResetTokenRepository;

    @Value("${app.security.max-failed-attempts}")
    private int maxFailedAttempts;

    @Value("${app.security.lock-time-duration-ms}")
    private long lockTimeMs;

    // Function register user
    @Transactional
    public void registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already taken!");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(Role.CUSTOMER)
                .enabled(false) // Phải verify email mới được login
                .build();

        User savedUser = userRepository.save(user);

        // Tạo token và gửi email
        VerificationToken vToken = tokenService.createVerificationToken(savedUser);
        emailService.sendVerificationEmail(savedUser.getEmail(), vToken.getToken());
    }


    // Function login user
    @Transactional
    public AuthResponse loginUser(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Bad credentials"));

        if (!user.isEnabled()) {
            throw new RuntimeException("Account is not verified. Please check your email.");
        }

        checkIfAccountLocked(user);

        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, password)
            );

            resetFailedAttempts(user);

            String accessToken = tokenProvider.generateToken(auth);
            RefreshToken refreshToken = tokenService.createRefreshToken(user.getId());

            return AuthResponse.builder()
                    .accessToken(accessToken)
                    .refreshToken(refreshToken.getToken())
                    .tokenType("Bearer")
                    .build();

        } catch (Exception e) {
            handleFailedLogin(user);
            throw new RuntimeException("Bad credentials");
        }
    }

    // Function check locked account
    private void checkIfAccountLocked(User user) {
        if (user.isAccountLocked()) {
            if (user.getLockTime().plusNanos(lockTimeMs * 1_000_000).isBefore(LocalDateTime.now())) {
                user.setAccountLocked(false);
                user.setFailedLoginAttempts(0);
                user.setLockTime(null);
                userRepository.save(user);
            } else {
                throw new LockedException("Account is temporarily locked. Try again later.");
            }
        }
    }

    private void handleFailedLogin(User user) {
        user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
        if (user.getFailedLoginAttempts() >= maxFailedAttempts) {
            user.setAccountLocked(true);
            user.setLockTime(LocalDateTime.now());
        }
        userRepository.save(user);
    }

    private void resetFailedAttempts(User user) {
        if (user.getFailedLoginAttempts() > 0) {
            user.setFailedLoginAttempts(0);
            userRepository.save(user);
        }
    }

    @Transactional
    public void verifyEmail(String token) {
        VerificationToken verificationToken = verificationTokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Token không hợp lệ hoặc đã hết hạn!"));

        if (verificationToken.getExpiryDate().isBefore(java.time.Instant.now())) {
            verificationTokenRepository.delete(verificationToken);
            throw new RuntimeException("Token đã hết hạn. Vui lòng đăng ký lại.");
        }

        User user = verificationToken.getUser();
        user.setEnabled(true);
        userRepository.save(user);

        // Xóa token sau khi xác thực thành công
        verificationTokenRepository.delete(verificationToken);
    }

    @Transactional
    public AuthResponse refreshAccessToken(String requestRefreshToken) {
        return refreshTokenRepository.findByToken(requestRefreshToken)
                .map(tokenService::verifyRefreshTokenExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    // Tạo Access Token mới
                    String newAccessToken = tokenProvider.generateToken(
                            new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities())
                    );
                    return AuthResponse.builder()
                            .accessToken(newAccessToken)
                            .refreshToken(requestRefreshToken) // Giữ nguyên refresh token cũ
                            .tokenType("Bearer")
                            .build();
                })
                .orElseThrow(() -> new RuntimeException("Refresh token không tồn tại trong hệ thống!"));
    }

    @Transactional
    public void logoutUser(String refreshToken) {
        refreshTokenRepository.findByToken(refreshToken)
                .ifPresent(refreshTokenRepository::delete);
    }

    @Transactional
    public AuthResponse loginAdminWith2FA(String email, String password, int totpCode) {
        User admin = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin không tồn tại"));

        if (admin.getRole() != Role.ADMIN) {
            throw new RuntimeException("Tài khoản không có quyền Admin!");
        }

        // 1. Xác thực mật khẩu và kiểm tra khóa tài khoản (dùng lại logic cũ)
        loginUser(email, password);

        // 2. Kiểm tra mã 2FA từ Google Authenticator
        boolean isCodeValid = gAuth.authorize(admin.getTwoFactorSecret(), totpCode);
        if (!isCodeValid) {
            throw new RuntimeException("Mã xác thực 2FA không chính xác!");
        }

        // 3. Tạo token nếu thành công
        Authentication auth = new UsernamePasswordAuthenticationToken(admin, password, admin.getAuthorities());
        String accessToken = tokenProvider.generateToken(auth);
        RefreshToken refreshToken = tokenService.createRefreshToken(admin.getId());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .build();
    }

    @Transactional
    public void processForgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản với email này!"));

        // Cập nhật hoặc tạo mới token
        PasswordResetToken resetToken = passwordResetTokenRepository.findByUser(user)
                .orElse(new PasswordResetToken());

        resetToken.setUser(user);
        resetToken.setToken(java.util.UUID.randomUUID().toString());
        resetToken.setExpiryDate(java.time.Instant.now().plusSeconds(3600)); // Hết hạn sau 1 giờ

        passwordResetTokenRepository.save(resetToken);
        emailService.sendPasswordResetEmail(user.getEmail(), resetToken.getToken());
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Token không hợp lệ hoặc không tồn tại!"));

        if (resetToken.getExpiryDate().isBefore(java.time.Instant.now())) {
            passwordResetTokenRepository.delete(resetToken);
            throw new RuntimeException("Token đã hết hạn. Vui lòng yêu cầu lại!");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Đổi pass xong thì xóa token đi
        passwordResetTokenRepository.delete(resetToken);
    }

    @Transactional
    public void changePassword(String email, String oldPassword, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new RuntimeException("Mật khẩu cũ không chính xác!");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}