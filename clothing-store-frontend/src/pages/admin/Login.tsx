// src/pages/admin/Login.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldAlert } from "lucide-react";
import { authService } from "../../services/auth.service";
import axios from "axios";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    totpCode: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Xử lý thay đổi input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(""); // Clear lỗi khi user gõ lại
  };

  // Xử lý submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.totpCode) {
      setError("Vui lòng điền đầy đủ thông tin và mã 2FA.");
      return;
    }

    try {
      setIsLoading(true);
      // Ép kiểu totpCode sang number vì backend yêu cầu Integer
      const payload = {
        ...formData,
        totpCode: parseInt(formData.totpCode, 10),
      };

      const data = await authService.adminLogin(payload);

      // Lưu token vào storage
      authService.setTokens(data.accessToken, data.refreshToken);

      // Chuyển hướng vào Dashboard
      navigate("/admin");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Đăng nhập thất bại. Kiểm tra lại tài khoản hoặc mã 2FA.",
        );
      } else {
        setError("Có lỗi xảy ra, vui lòng thử lại.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-vercel-dark px-4">
      <div className="max-w-md w-full bg-vercel-card border border-vercel-border rounded-xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-vercel-text">Admin TRILUX</h2>
          <p className="text-vercel-muted text-sm mt-2">
            Đăng nhập với tài khoản quản trị viên
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-md mb-6 flex items-start">
            <ShieldAlert className="w-5 h-5 mr-2 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-vercel-muted mb-1">
              Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-vercel-muted" />
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text placeholder-vercel-muted focus:outline-none focus:ring-1 focus:ring-vercel-text focus:border-vercel-text sm:text-sm transition-colors"
                placeholder="admin@clothingstore.com"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-vercel-muted mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-vercel-muted" />
              </div>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text placeholder-vercel-muted focus:outline-none focus:ring-1 focus:ring-vercel-text focus:border-vercel-text sm:text-sm transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {/* 2FA Code */}
          <div>
            <label className="block text-sm font-medium text-vercel-muted mb-1">
              2FA Authenticator Code
            </label>
            <input
              type="text"
              name="totpCode"
              value={formData.totpCode}
              onChange={handleChange}
              maxLength={6}
              className="block w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text placeholder-vercel-muted focus:outline-none focus:ring-1 focus:ring-vercel-text focus:border-vercel-text sm:text-sm transition-colors text-center tracking-widest font-mono text-lg"
              placeholder="000000"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-vercel-dark bg-vercel-primary hover:bg-vercel-primaryHover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-vercel-primary focus:ring-offset-vercel-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-6"
          >
            {isLoading ? "Đang xác thực..." : "Đăng nhập"}
          </button>
        </form>
      </div>
    </div>
  );
}
