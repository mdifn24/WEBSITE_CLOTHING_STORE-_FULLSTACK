// ==========================================
// =============== ADMIN ====================
// ==========================================
export interface AdminLoginRequest {
  email: string;
  password: string;
  totpCode: number; // Backend yêu cầu Integer
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

// ==========================================
// =============== CUSTOMER =================
// ==========================================
export interface CustomerLoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}
