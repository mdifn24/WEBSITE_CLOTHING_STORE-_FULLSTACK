// src/pages/customer/ForgotPassword.tsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, AlertCircle, CheckCircle2, Send } from "lucide-react";
import { authService } from "../../services/auth.service";
import { AxiosError } from "axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Vui lòng nhập email của bạn.");
      return;
    }

    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const message = await authService.forgotPassword({ email });
      setSuccess(message); // "Nếu email tồn tại, link khôi phục đã được gửi."
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(
        axiosError.response?.data?.message ||
          "Đã xảy ra lỗi. Vui lòng thử lại sau.",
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
            Khôi phục mật khẩu
          </h2>
          <p className="text-vercel-muted text-sm mt-2">
            Nhập email của bạn và chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
            <p className="text-vercel-text font-medium mb-2">
              Đã gửi email khôi phục!
            </p>
            <p className="text-sm text-vercel-muted mb-6">{success}</p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 border border-vercel-border rounded-lg shadow-sm text-sm font-medium text-vercel-text bg-vercel-dark hover:bg-vercel-hover transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại Đăng nhập
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-vercel-text mb-1.5">
                Email đã đăng ký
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
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-vercel-dark bg-vercel-text hover:bg-white focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-vercel-dark border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" /> Gửi link khôi phục
                </>
              )}
            </button>

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center text-sm font-medium text-vercel-muted hover:text-vercel-text transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại Đăng nhập
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
