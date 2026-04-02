// src/pages/customer/account/ChangePassword.tsx
import React, { useState } from "react";
import { Lock, Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { authService } from "../../../services/auth.service";
import { AxiosError } from "axios";

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate phía Frontend
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Vui lòng điền đầy đủ tất cả các trường.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp với mật khẩu mới.");
      return;
    }

    if (oldPassword === newPassword) {
      setError("Mật khẩu mới không được trùng với mật khẩu cũ.");
      return;
    }

    setIsSaving(true);

    try {
      const message = await authService.changePassword({
        oldPassword,
        newPassword,
      });
      setSuccess(message); // Hiển thị câu "Đổi mật khẩu thành công!" từ Backend

      // Xóa rỗng các ô input sau khi thành công
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(axiosError.response?.data?.message || "Đổi mật khẩu thất bại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-vercel-text mb-6">Đổi mật khẩu</h2>
      <p className="text-sm text-vercel-muted mb-8">
        Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác
      </p>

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

      <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-vercel-text mb-2">
            Mật khẩu hiện tại
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-vercel-muted" />
            </div>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
              className="block w-full pl-10 pr-4 py-2 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text focus:outline-none focus:border-vercel-text"
              placeholder="Nhập mật khẩu cũ..."
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-vercel-text mb-2">
            Mật khẩu mới
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-blue-400/50" />
            </div>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="block w-full pl-10 pr-4 py-2 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="Tối thiểu 6 ký tự"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-vercel-text mb-2">
            Xác nhận mật khẩu mới
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-blue-400/50" />
            </div>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="block w-full pl-10 pr-4 py-2 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="Nhập lại mật khẩu mới"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center px-6 py-2.5 bg-vercel-text text-vercel-dark font-medium rounded-lg hover:bg-white transition-colors disabled:opacity-50 mt-4"
        >
          {isSaving ? (
            <span className="w-4 h-4 border-2 border-vercel-dark border-t-transparent rounded-full animate-spin mr-2"></span>
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Cập nhật mật khẩu
        </button>
      </form>
    </div>
  );
}
