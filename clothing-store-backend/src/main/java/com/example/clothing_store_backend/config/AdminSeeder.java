package com.example.clothing_store_backend.config;

import com.example.clothing_store_backend.entity.auth.Role;
import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.repository.user.UserRepository;
import com.warrenstrange.googleauth.GoogleAuthenticator;
import com.warrenstrange.googleauth.GoogleAuthenticatorKey;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Kiểm tra xem đã có tài khoản admin chưa
        if (userRepository.findByEmail("admin@clothingstore.com").isEmpty()) {

            // Khởi tạo thư viện Google Authenticator
            GoogleAuthenticator gAuth = new GoogleAuthenticator();
            // Tạo ra một Secret Key ngẫu nhiên cho Admin này
            GoogleAuthenticatorKey key = gAuth.createCredentials();
            String totpSecret = key.getKey();

            // Tạo tài khoản Admin
            User admin = User.builder()
                    .email("admin@clothingstore.com")
                    .password(passwordEncoder.encode("" +
                            "" +
                            "")) // Mật khẩu mặc định
                    .fullName("Super Administrator")
                    .role(Role.ADMIN)
                    .enabled(true) // Admin thì không cần xác thực email, cho phép login luôn
                    .twoFactorSecret(totpSecret) // Lưu mã Secret Key vào DB
                    .build();

            userRepository.save(admin);

            // In thông tin ra Console để Developer biết cách đăng nhập
            System.out.println("=========================================================");
            System.out.println("🚀 ĐÃ TẠO TÀI KHOẢN ADMIN MẶC ĐỊNH THÀNH CÔNG 🚀");
            System.out.println("Email: admin@clothingstore.com");
            System.out.println("Password: Admin@123456");
            System.out.println("🔑 MÃ 2FA SECRET (NHẬP VÀO GOOGLE AUTHENTICATOR APP): " + totpSecret);
            System.out.println("=========================================================");
        }
    }
}