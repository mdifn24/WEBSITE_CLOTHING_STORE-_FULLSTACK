// src/pages/customer/auth/Register.tsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserPlus,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { authService } from "../../services/auth.service";
import { AxiosError } from "axios";

export default function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName || !email || !password || !confirmPassword) {
      setError("Vui lòng điền đầy đủ thông tin.");
      return;
    }

    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setIsLoading(true);

    try {
      const message = await authService.register({ email, password, fullName });
      setSuccess(message); // Hiển thị thông báo "Kiểm tra email để kích hoạt"

      // Đợi 3 giây rồi chuyển về trang đăng nhập
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(
        axiosError.response?.data?.message ||
          "Đăng ký thất bại. Vui lòng thử lại.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-vercel-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-vercel-card border border-vercel-border rounded-2xl shadow-xl overflow-hidden p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-vercel-text">Tạo tài khoản</h2>
          <p className="text-vercel-muted text-sm mt-2">
            Đăng ký để trải nghiệm mua sắm tuyệt vời
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center text-green-400 text-sm">
            <CheckCircle2 className="w-4 h-4 mr-2 flex-shrink-0" />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-vercel-text mb-1.5">
              Họ và tên
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-vercel-muted" />
              </div>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text placeholder-vercel-muted focus:outline-none focus:border-vercel-text transition-colors text-sm"
                placeholder="Nguyễn Văn A"
                required
                disabled={isLoading || !!success}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-vercel-text mb-1.5">
              Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-vercel-muted" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text placeholder-vercel-muted focus:outline-none focus:border-vercel-text transition-colors text-sm"
                placeholder="you@example.com"
                required
                disabled={isLoading || !!success}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-vercel-text mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-vercel-muted" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text placeholder-vercel-muted focus:outline-none focus:border-vercel-text transition-colors text-sm"
                placeholder="Tối thiểu 6 ký tự"
                required
                disabled={isLoading || !!success}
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
                placeholder="Nhập lại mật khẩu"
                required
                disabled={isLoading || !!success}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !!success}
            className="w-full flex justify-center items-center py-2.5 px-4 mt-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-vercel-dark bg-vercel-text hover:bg-white focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-vercel-dark border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <UserPlus className="w-4 h-4 mr-2" /> Đăng ký
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-vercel-muted">
          Đã có tài khoản?{" "}
          <Link
            to="/login"
            className="font-medium text-vercel-text hover:underline transition-colors"
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
