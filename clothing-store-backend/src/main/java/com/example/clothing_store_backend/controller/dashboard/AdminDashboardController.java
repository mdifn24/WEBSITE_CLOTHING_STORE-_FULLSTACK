package com.example.clothing_store_backend.controller.dashboard;

import com.example.clothing_store_backend.dto.response.ApiResponse;
import com.example.clothing_store_backend.dto.response.dashboard.DashboardResponse;
import com.example.clothing_store_backend.service.dashboard.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboardOverview() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Thành công", dashboardService.getDashboardData()));
    }
}