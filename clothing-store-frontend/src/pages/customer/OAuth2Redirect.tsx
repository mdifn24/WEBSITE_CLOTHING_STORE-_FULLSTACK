// src/pages/customer/OAuth2Redirect.tsx
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function OAuth2Redirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Dùng useRef để chặn Strict Mode của React 18 gọi useEffect 2 lần
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const accessToken = searchParams.get("accessToken");
    const refreshToken = searchParams.get("refreshToken");

    if (accessToken && refreshToken) {
      // Lưu token từ URL do Spring Boot redirect về
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);

      // Xóa URL Params cho sạch và đá về trang chủ
      navigate("/", { replace: true });
    } else {
      // Xác thực thất bại hoặc thiếu token
      navigate("/login", { replace: true });
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-vercel-dark flex items-center justify-center p-4">
      <div className="bg-vercel-card border border-vercel-border rounded-2xl shadow-xl p-8 flex flex-col items-center max-w-sm w-full">
        <span className="w-10 h-10 border-4 border-vercel-text border-t-transparent rounded-full animate-spin mb-4"></span>
        <h2 className="text-lg font-bold text-vercel-text mb-2">
          Đang xác thực...
        </h2>
        <p className="text-vercel-muted text-sm text-center">
          Vui lòng đợi trong giây lát, chúng tôi đang kết nối với Google.
        </p>
      </div>
    </div>
  );
}
