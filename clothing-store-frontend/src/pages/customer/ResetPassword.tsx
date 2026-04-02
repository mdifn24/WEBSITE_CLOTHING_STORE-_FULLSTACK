// src/pages/customer/ResetPassword.tsx
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, AlertCircle, CheckCircle2 } from "lucide-react";
import { authService } from "../../services/auth.service";
import { AxiosError } from "axios";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token"); // Lấy token từ URL

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Nếu người dùng truy cập trực tiếp mà không có token trên URL
  if (!token) {
    return (
      <div className="min-h-screen bg-vercel-dark flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-vercel-card border border-vercel-border rounded-2xl shadow-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-vercel-text mb-2">
            Liên kết không hợp lệ
          </h2>
          <p className="text-vercel-muted text-sm mb-6">
            Liên kết đặt lại mật khẩu của bạn bị thiếu hoặc không hợp lệ.
          </p>
          <Link
            to="/forgot-password"
            className="text-blue-400 hover:underline text-sm"
          >
            Yêu cầu liên kết mới
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!newPassword || !confirmPassword) {
      setError("Vui lòng điền đầy đủ thông tin.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setIsLoading(true);

    try {
      const message = await authService.resetPassword({ token, newPassword });
      setSuccess(message); // "Đặt lại mật khẩu thành công!"

      // Chờ 3 giây cho khách đọc thông báo rồi tự đá về trang đăng nhập
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(
        axiosError.response?.data?.message ||
          "Đổi mật khẩu thất bại. Token có thể đã hết hạn.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-vercel-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-vercel-card border border-vercel-border rounded-2xl shadow-xl overflow-hidden p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-vercel-text">
            Đặt mật khẩu mới
          </h2>
          <p className="text-vercel-muted text-sm mt-2">
            Vui lòng nhập mật khẩu mới cho tài khoản của bạn.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        {success ? (
          <div className="mb-6 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center text-green-400 text-sm">
            <CheckCircle2 className="w-4 h-4 mr-2 flex-shrink-0" />
            {success}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-vercel-text mb-1.5">
                Mật khẩu mới
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-vercel-muted" />
                </div>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text placeholder-vercel-muted focus:outline-none focus:border-vercel-text transition-colors text-sm"
                  placeholder="Tối thiểu 6 ký tự"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-vercel-text mb-1.5">
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-vercel-muted" />
                </div>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text placeholder-vercel-muted focus:outline-none focus:border-vercel-text transition-colors text-sm"
                  placeholder="Nhập lại mật khẩu mới"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-2.5 px-4 mt-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-vercel-dark bg-vercel-text hover:bg-white focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-vercel-dark border-t-transparent rounded-full animate-spin"></span>
              ) : (
                "Đổi mật khẩu"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
