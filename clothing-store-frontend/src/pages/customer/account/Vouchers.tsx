// src/pages/customer/account/Vouchers.tsx
import { useState, useEffect, useCallback } from "react";
import { Ticket, Clock, Copy, CheckCircle2, AlertCircle } from "lucide-react";
import { voucherService } from "../../../services/voucher.service";
import type { Voucher } from "../../../types/voucher.type";

export default function Vouchers() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const fetchVouchers = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await voucherService.getMyVouchers();
      setVouchers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVouchers();
  }, [fetchVouchers]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2000); // Ẩn thông báo "Đã copy" sau 2 giây
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("vi-VN").format(value) + "đ";
  };

  const calculateDaysLeft = (endDateStr: string) => {
    const end = new Date(endDateStr).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  if (isLoading)
    return <div className="text-vercel-muted p-6">Đang tải kho Voucher...</div>;

  return (
    <div>
      <h2 className="text-xl font-bold text-vercel-text mb-6">
        Kho Voucher của tôi
      </h2>

      {vouchers.length === 0 ? (
        <div className="text-center py-16">
          <Ticket className="w-16 h-16 text-vercel-muted mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium text-vercel-text mb-2">
            Bạn chưa có mã giảm giá nào
          </h3>
          <p className="text-vercel-muted text-sm">
            Hãy tiếp tục mua sắm để nhận thêm nhiều ưu đãi nhé!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vouchers.map((voucher) => {
            const daysLeft = calculateDaysLeft(voucher.endDate);
            const isExpiringSoon = daysLeft <= 3; // Sắp hết hạn (<= 3 ngày)

            return (
              <div
                key={voucher.id}
                className="relative bg-vercel-dark border border-vercel-border rounded-xl flex overflow-hidden hover:border-vercel-muted transition-colors"
              >
                {/* Viền đục lỗ mô phỏng vé */}
                <div className="w-1/3 bg-vercel-text text-vercel-dark p-4 flex flex-col justify-center items-center border-r border-dashed border-vercel-dark relative">
                  <div className="absolute -top-3 -right-3 w-6 h-6 bg-vercel-card rounded-full"></div>
                  <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-vercel-card rounded-full"></div>

                  <span className="font-black text-2xl text-center leading-tight">
                    {voucher.discountType === "PERCENTAGE"
                      ? `${voucher.discountValue}%`
                      : formatCurrency(voucher.discountValue)}
                  </span>
                  <span className="text-xs font-bold uppercase mt-1 opacity-80">
                    Giảm giá
                  </span>
                </div>

                {/* Nội dung chi tiết */}
                <div className="w-2/3 p-4 flex flex-col justify-between">
                  <div>
                    <h4
                      className="font-bold text-vercel-text text-sm mb-1 truncate"
                      title={voucher.name}
                    >
                      {voucher.name}
                    </h4>
                    <p className="text-xs text-vercel-muted mb-2">
                      Đơn tối thiểu {formatCurrency(voucher.minOrderValue)}
                      {voucher.discountType === "PERCENTAGE" &&
                        voucher.maxDiscountAmount && (
                          <span>
                            {" "}
                            - Giảm tối đa{" "}
                            {formatCurrency(voucher.maxDiscountAmount)}
                          </span>
                        )}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div
                      className={`flex items-center text-xs font-medium ${isExpiringSoon ? "text-red-400" : "text-vercel-muted"}`}
                    >
                      {isExpiringSoon ? (
                        <AlertCircle className="w-3.5 h-3.5 mr-1" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 mr-1" />
                      )}
                      {daysLeft === 0
                        ? "Hết hạn hôm nay"
                        : `Còn ${daysLeft} ngày`}
                    </div>

                    <button
                      onClick={() => handleCopyCode(voucher.code)}
                      className={`flex items-center px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                        copiedCode === voucher.code
                          ? "bg-green-500/20 text-green-400 border border-green-500/30"
                          : "bg-vercel-card border border-vercel-border text-vercel-text hover:bg-vercel-hover"
                      }`}
                    >
                      {copiedCode === voucher.code ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Đã chép
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 mr-1" /> Copy mã
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
