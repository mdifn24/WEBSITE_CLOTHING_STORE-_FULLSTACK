package com.example.clothing_store_backend.security;

import com.example.clothing_store_backend.entity.auth.Role;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.repository.user.UserRepository;
import com.example.clothing_store_backend.service.TokenService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtTokenProvider tokenProvider;
    private final TokenService tokenService;

    // Thay đổi URL này thành URL Frontend của bạn nếu chạy port khác
    private final String FRONTEND_OAUTH2_REDIRECT_URL = "http://localhost:5173/oauth2/redirect";

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        // Kiểm tra hoặc tạo user mới
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = User.builder()
                    .email(email)
                    .fullName(name)
                    .password("") // OAuth2 không cần mật khẩu hệ thống
                    .role(Role.CUSTOMER)
                    .enabled(true)
                    .build();
            return userRepository.save(newUser);
        });

        // Tạo JWT Token
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
        String accessToken = tokenProvider.generateToken(auth);
        String refreshToken = tokenService.createRefreshToken(user.getId()).getToken();

        // ĐÃ FIX: Chuyển hướng về Frontend kèm theo Token trong tham số URL
        String targetUrl = UriComponentsBuilder.fromUriString(FRONTEND_OAUTH2_REDIRECT_URL)
                .queryParam("accessToken", accessToken)
                .queryParam("refreshToken", refreshToken)
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}