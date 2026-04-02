// src/pages/customer/account/Profile.tsx
import React, { useState, useEffect } from "react";
import { profileService } from "../../../services/profile.service";
import { AxiosError } from "axios";
import { Save, AlertCircle, CheckCircle2 } from "lucide-react";
import type { UserProfile } from "../../../types/profile.type";

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;
    profileService
      .getProfile()
      .then((data) => {
        if (isMounted) {
          setProfile(data);
          setFullName(data.fullName || "");
          setPhone(data.phone || "");
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error(err);
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      await profileService.updateProfile({ fullName, phone });
      setSuccess("Cập nhật thông tin thành công!");
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(axiosError.response?.data?.message || "Cập nhật thất bại.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading)
    return (
      <div className="animate-pulse flex space-x-4">
        <div className="flex-1 space-y-4 py-1">
          <div className="h-4 bg-vercel-dark rounded w-3/4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-vercel-dark rounded"></div>
          </div>
        </div>
      </div>
    );

  return (
    <div>
      <h2 className="text-xl font-bold text-vercel-text mb-6">Hồ sơ của tôi</h2>
      <p className="text-sm text-vercel-muted mb-8">
        Quản lý thông tin hồ sơ để bảo mật tài khoản
      </p>

      {error && (
        <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 mr-2" />
          {error}
        </div>
      )}
      {success && (
        <div className="mb-6 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center text-green-400 text-sm">
          <CheckCircle2 className="w-4 h-4 mr-2" />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-vercel-text mb-2">
            Email đăng nhập
          </label>
          <input
            type="text"
            value={profile?.email || ""}
            disabled
            className="w-full px-4 py-2 bg-vercel-dark/50 border border-vercel-border rounded-lg text-vercel-muted cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-vercel-text mb-2">
            Họ và tên
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full px-4 py-2 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text focus:outline-none focus:border-vercel-text"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-vercel-text mb-2">
            Số điện thoại
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text focus:outline-none focus:border-vercel-text"
          />
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center px-6 py-2 bg-vercel-text text-vercel-dark font-medium rounded-lg hover:bg-white transition-colors disabled:opacity-50"
        >
          {isSaving ? (
            <span className="w-4 h-4 border-2 border-vercel-dark border-t-transparent rounded-full animate-spin mr-2"></span>
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}{" "}
          Lưu thay đổi
        </button>
      </form>
    </div>
  );
}
