package com.example.clothing_store_backend.service.user;

import com.example.clothing_store_backend.entity.user.User;
import com.example.clothing_store_backend.entity.auth.Role;
import com.example.clothing_store_backend.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional
    public void blockUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Tài khoản không tồn tại!"));

        // Tránh Admin tự khóa chính mình
        if (user.getRole() == Role.ADMIN) {
            throw new RuntimeException("Không thể khóa tài khoản Quản trị viên!");
        }

        user.setAccountLocked(true);
        userRepository.save(user);
    }

    @Transactional
    public void unblockUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Tài khoản không tồn tại!"));

        user.setAccountLocked(false);
        user.setFailedLoginAttempts(0); // Xóa luôn số lần đăng nhập sai
        user.setLockTime(null);
        userRepository.save(user);
    }
}