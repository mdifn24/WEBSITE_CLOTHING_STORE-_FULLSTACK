// src/pages/customer/PaymentResult.tsx
import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { orderService } from "../../services/order.service";

export default function PaymentResult() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  // Nhận diện trạng thái ngay từ đầu
  const isCodSuccess = queryParams.get("status") === "success";
  const isVnPay = !!queryParams.get("vnp_ResponseCode");

  // KHỞI TẠO ĐÚNG STATE NGAY TỪ ĐẦU (Giải quyết triệt để lỗi useEffect)
  const [status, setStatus] = useState<"loading" | "success" | "fail">(
    isCodSuccess ? "success" : isVnPay ? "loading" : "fail",
  );
  const [message, setMessage] = useState(
    isCodSuccess
      ? "Đặt hàng thành công! Chúng tôi sẽ sớm liên hệ giao hàng."
      : isVnPay
        ? "Đang xử lý kết quả thanh toán..."
        : "Truy cập không hợp lệ.",
  );
  const [orderCode, setOrderCode] = useState<string | null>(
    isCodSuccess ? queryParams.get("orderCode") : null,
  );

  const hasProcessed = useRef(false);

  useEffect(() => {
    // Chỉ chạy Effect bất đồng bộ cho trường hợp VNPay
    if (!isVnPay || hasProcessed.current) return;
    hasProcessed.current = true;

    orderService
      .verifyVNPay(location.search)
      .then((res) => {
        setStatus(res.success ? "success" : "fail");
        setMessage(res.message);
        setOrderCode(res.data);
      })
      .catch((err) => {
        console.error(err);
        setStatus("fail");
        setMessage("Xác thực thanh toán thất bại hoặc lỗi mạng.");
      });
  }, [location.search, isVnPay]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center py-12">
      <div className="bg-vercel-card border border-vercel-border rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl">
        {status === "loading" && (
          <div className="flex flex-col items-center">
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-vercel-text mb-2">
              Vui lòng chờ
            </h2>
            <p className="text-vercel-muted">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center animate-bounce-in">
            <div className="w-20 h-20 bg-green-500/10 border-2 border-green-500/20 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-3xl font-black text-vercel-text mb-4">
              Giao dịch thành công!
            </h2>
            <p className="text-vercel-muted mb-2">{message}</p>
            {orderCode && (
              <p className="text-sm font-bold text-vercel-text mb-8">
                Mã đơn hàng: #{orderCode}
              </p>
            )}

            <div className="flex gap-4 w-full">
              <Link
                to="/products"
                className="flex-1 py-3 border border-vercel-border text-vercel-text font-bold rounded-xl hover:bg-vercel-hover transition-colors"
              >
                Tiếp tục mua sắm
              </Link>
              {localStorage.getItem("accessToken") && (
                <Link
                  to={`/account/orders/${orderCode}`}
                  className="flex-1 py-3 bg-vercel-text text-vercel-dark font-bold rounded-xl hover:bg-white transition-colors flex items-center justify-center"
                >
                  Xem đơn hàng <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              )}
            </div>
          </div>
        )}

        {status === "fail" && (
          <div className="flex flex-col items-center animate-bounce-in">
            <div className="w-20 h-20 bg-red-500/10 border-2 border-red-500/20 rounded-full flex items-center justify-center mb-6">
              <XCircle className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-3xl font-black text-vercel-text mb-4">
              Giao dịch thất bại!
            </h2>
            <p className="text-red-400 mb-2">{message}</p>
            {orderCode && (
              <p className="text-sm text-vercel-muted mb-8">
                Đơn hàng #{orderCode} đã bị hủy do chưa được thanh toán.
              </p>
            )}

            <Link
              to="/cart"
              className="w-full py-3 bg-vercel-text text-vercel-dark font-bold rounded-xl hover:bg-white transition-colors flex items-center justify-center"
            >
              <ShoppingBag className="w-5 h-5 mr-2" /> Quay lại giỏ hàng
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
