package com.example.clothing_store_backend.entity.chat;

import com.example.clothing_store_backend.entity.user.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;
import jakarta.persistence.Transient;

@Entity
@Table(name = "chat_messages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ID của khách hàng tham gia đoạn chat này
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private User customer;

    // Phân biệt ai là người gửi: "CUSTOMER" hoặc "ADMIN"
    @Column(nullable = false, length = 20)
    private String senderRole;

    @Column(columnDefinition = "NVARCHAR(MAX)", nullable = false)
    private String content;

    @Builder.Default
    private boolean isRead = false; // Trạng thái đã xem hay chưa

    @CreationTimestamp
    private LocalDateTime timestamp;

    @Transient()
    @JsonProperty("customerId")
    public Long getCustomerId() {
        return customer != null ? customer.getId() : null;
    }
}