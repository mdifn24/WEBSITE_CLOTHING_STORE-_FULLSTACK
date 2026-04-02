package com.example.clothing_store_backend.dto.response.dashboard;

public interface TopProductProjection {
    Long getProductId();
    String getProductName();
    Long getTotalSold();
}