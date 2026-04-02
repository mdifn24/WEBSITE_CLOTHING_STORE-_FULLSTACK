// src/services/auth.service.ts
import api from "./api";
import type {
  AdminLoginRequest,
  AuthResponse,
  ChangePasswordRequest,
  CustomerLoginRequest,
  ForgotPasswordRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from "../types/auth.type";
import type { ApiResponse } from "../types/common.type";

export const authService = {
  // ==========================================
  // =============== ADMIN ====================
  // ==========================================
  // Hàm gọi API đăng nhập Admin
  adminLogin: async (payload: AdminLoginRequest): Promise<AuthResponse> => {
    // API endpoint: /api/admin/login theo AdminAuthController.java
    const response = await api.post<ApiResponse<AuthResponse>>(
      "/admin/login",
      payload,
    );
    return response.data.data; // Trả về object chứa accessToken và refreshToken
  },

  // Hàm tiện ích xử lý lưu Token
  setTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
  },

  // Xóa token khi Logout
  clearTokens: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },

  // ==========================================
  // =============== CUSTOMER =================
  // ==========================================

  customerLogin: async (
    payload: CustomerLoginRequest,
  ): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>(
      "/auth/login",
      payload,
    );
    return response.data.data;
  },

  register: async (payload: RegisterRequest): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      "/auth/register",
      payload,
    );
    return response.data.message;
  },

  forgotPassword: async (payload: ForgotPasswordRequest): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      "/auth/forgot-password",
      payload,
    );
    return response.data.message;
  },

  resetPassword: async (payload: ResetPasswordRequest): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      "/auth/reset-password",
      payload,
    );
    return response.data.message;
  },

  // Hàm tạo URL để gọi Google OAuth2
  getGoogleAuthUrl: (): string => {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
    // Xóa đuôi /api vì Endpoint OAuth2 của Spring Boot nằm ở Root
    return `${apiUrl.replace("/api", "")}/oauth2/authorization/google`;
  },

  changePassword: async (payload: ChangePasswordRequest): Promise<string> => {
    // Gọi đúng API PUT /api/auth/change-password
    const response = await api.put<ApiResponse<string>>(
      "/auth/change-password",
      payload,
    );
    return response.data.message;
  },
};
