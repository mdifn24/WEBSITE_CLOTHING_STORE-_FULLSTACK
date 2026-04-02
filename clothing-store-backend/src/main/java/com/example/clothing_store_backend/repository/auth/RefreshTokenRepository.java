package com.example.clothing_store_backend.repository.auth;

import com.example.clothing_store_backend.entity.auth.RefreshToken;
import com.example.clothing_store_backend.entity.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByToken(String token);


    Optional<RefreshToken> findByUser(User user);
}