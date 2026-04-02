package com.example.clothing_store_backend.entity.contact;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "contact_images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContactImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contact_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Contact contact;

    @Column(nullable = false)
    private String imageUrl;
}