// src/pages/customer/account/OrderDetail.tsx
import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  MapPin,
  CreditCard,
  AlertCircle,
  MessageSquarePlus,
  CheckCircle2,
} from "lucide-react";
import { orderService } from "../../../services/order.service";
import type { Order } from "../../../types/order.type";
import { getOrderStatusConfig } from "../../../utils/order.util";
import { AxiosError } from "axios";

// IMPORT REVIEW MODAL
import ReviewModal from "../../../components/customer/ReviewModal";

export default function OrderDetail() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // STATE QUẢN LÝ MODAL ĐÁNH GIÁ
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchOrderDetail = useCallback(async () => {
    if (!code) return;
    try {
      setIsLoading(true);
      const data = await orderService.getMyOrderByCode(code);
      setOrder(data);
    } catch (error) {
      console.error(error);
      navigate("/account/orders", { replace: true });
    } finally {
      setIsLoading(false);
    }
  }, [code, navigate]);

  useEffect(() => {
    fetchOrderDetail();
  }, [fetchOrderDetail]);

  const handleCancelOrder = async () => {
    const reason = window.prompt("Vui lòng nhập lý do hủy đơn hàng:");
    if (!reason) return;

    try {
      setIsProcessing(true);
      await orderService.cancelOrder(order!.code, reason);
      alert("Hủy đơn hàng thành công!");
      fetchOrderDetail();
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      alert(error.response?.data?.message || "Hủy thất bại.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReturnOrder = async () => {
    const reason = window.prompt(
      "Vui lòng nhập lý do trả hàng (kèm link ảnh nếu có):",
    );
    if (!reason) return;

    try {
      setIsProcessing(true);
      await orderService.requestReturn(order!.code, reason);
      alert("Gửi yêu cầu trả hàng thành công. Vui lòng chờ phản hồi.");
      fetchOrderDetail();
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      alert(error.response?.data?.message || "Gửi yêu cầu thất bại.");
    } finally {
      setIsProcessing(false);
    }
  };

  // HÀM MỞ MODAL ĐÁNH GIÁ
  const openReviewModal = (productId: number, productName: string) => {
    setSelectedProduct({ id: productId, name: productName });
    setReviewModalOpen(true);
  };

  if (isLoading || !order)
    return (
      <div className="text-vercel-muted p-6">Đang tải chi tiết đơn hàng...</div>
    );

  const statusConfig = getOrderStatusConfig(order.status);

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center gap-4 border-b border-vercel-border pb-4">
        <Link
          to="/account/orders"
          className="p-2 bg-vercel-dark border border-vercel-border rounded-lg hover:bg-vercel-hover transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-vercel-text" />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-vercel-text">
            Chi tiết đơn hàng #{order.code}
          </h2>
          <p className="text-sm text-vercel-muted mt-0.5">
            Đặt ngày: {new Date(order.createdAt).toLocaleString("vi-VN")}
          </p>
        </div>
        <div className="ml-auto">
          <span
            className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded border ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border}`}
          >
            {statusConfig.label}
          </span>
        </div>
      </div>

      {order.cancelReason && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start text-red-400 text-sm">
          <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
          <div>
            <span className="font-bold">Lý do (Hủy/Trả): </span>
            {order.cancelReason}
          </div>
        </div>
      )}

      {/* Hành động Hủy / Trả hàng */}
      <div className="flex gap-4">
        {order.status === "PENDING" && (
          <button
            onClick={handleCancelOrder}
            disabled={isProcessing}
            className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
          >
            Hủy đơn hàng
          </button>
        )}
        {order.status === "DELIVERED" && (
          <button
            onClick={handleReturnOrder}
            disabled={isProcessing}
            className="px-4 py-2 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg text-sm font-medium hover:bg-orange-500/20 transition-colors disabled:opacity-50"
          >
            Yêu cầu trả hàng
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Khung Thông tin giao hàng */}
        <div className="bg-vercel-dark border border-vercel-border rounded-xl p-5">
          <h3 className="text-sm font-bold text-vercel-text flex items-center mb-4">
            <MapPin className="w-4 h-4 mr-2" /> Thông tin giao hàng
          </h3>
          <div className="space-y-2 text-sm">
            <p className="text-vercel-text">
              <span className="text-vercel-muted w-24 inline-block">
                Người nhận:
              </span>{" "}
              {order.customerName}
            </p>
            <p className="text-vercel-text">
              <span className="text-vercel-muted w-24 inline-block">
                Điện thoại:
              </span>{" "}
              {order.customerPhone}
            </p>
            <p className="text-vercel-text">
              <span className="text-vercel-muted w-24 inline-block">
                Địa chỉ:
              </span>{" "}
              {order.shippingAddress}
            </p>
            {order.note && (
              <p className="text-vercel-text mt-2 p-2 bg-vercel-card rounded border border-vercel-border">
                <span className="text-vercel-muted block text-xs mb-1">
                  Ghi chú:
                </span>{" "}
                {order.note}
              </p>
            )}
          </div>
        </div>

        {/* Khung Thanh toán */}
        <div className="bg-vercel-dark border border-vercel-border rounded-xl p-5">
          <h3 className="text-sm font-bold text-vercel-text flex items-center mb-4">
            <CreditCard className="w-4 h-4 mr-2" /> Thanh toán
          </h3>
          <div className="space-y-2 text-sm">
            <p className="text-vercel-text flex justify-between">
              <span className="text-vercel-muted">Phương thức:</span>
              <span className="font-medium">
                {order.paymentMethod === "COD"
                  ? "Thanh toán khi nhận hàng"
                  : "VNPay"}
              </span>
            </p>
            <p className="text-vercel-text flex justify-between">
              <span className="text-vercel-muted">Trạng thái:</span>
              <span
                className={`font-medium ${order.paymentStatus === "PAID" ? "text-green-400" : "text-yellow-400"}`}
              >
                {order.paymentStatus === "PAID"
                  ? "Đã thanh toán"
                  : order.paymentMethod === "COD"
                    ? "Thanh toán khi nhận hàng"
                    : "Đang chờ thanh toán"}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Khung Sản phẩm & Đánh giá */}
      <div className="bg-vercel-dark border border-vercel-border rounded-xl p-5">
        <h3 className="text-sm font-bold text-vercel-text flex items-center mb-4">
          <Clock className="w-4 h-4 mr-2" /> Sản phẩm đã mua
        </h3>

        <div className="space-y-4 mb-6">
          {order.orderDetails.map((detail) => {
            // Lấy tên sản phẩm (fallback nếu backend chưa trả về name)
            const displayProductName =
              detail.productName || `Sản phẩm #${detail.productId}`;

            return (
              <div
                key={detail.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-vercel-border/50 pb-4 gap-4 last:border-0 last:pb-0"
              >
                <div className="flex-1 w-full">
                  <p className="text-sm font-medium text-vercel-text line-clamp-1">
                    {displayProductName}
                  </p>
                  <p className="text-xs text-vercel-muted mt-1">
                    Biến thể: #{detail.productVariant.id} | Màu:{" "}
                    {detail.productVariant.color} | Size:{" "}
                    {detail.productVariant.size}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-sm text-vercel-text">
                      {detail.quantity} x{" "}
                      {detail.priceAtPurchase.toLocaleString("vi-VN")} ₫
                    </p>
                    <p className="text-sm font-bold text-vercel-text sm:hidden">
                      {(
                        detail.quantity * detail.priceAtPurchase
                      ).toLocaleString("vi-VN")}{" "}
                      ₫
                    </p>
                  </div>
                </div>

                {/* Khu vực giá (Desktop) & Nút Đánh giá */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto mt-2 sm:mt-0">
                  <p className="hidden sm:block text-sm font-bold text-vercel-text mb-2">
                    {(detail.quantity * detail.priceAtPurchase).toLocaleString(
                      "vi-VN",
                    )}{" "}
                    ₫
                  </p>

                  {/* LOGIC HIỂN THỊ NÚT ĐÁNH GIÁ */}
                  {order.status === "DELIVERED" && !detail.isReviewed && (
                    <button
                      onClick={() =>
                        openReviewModal(detail.productId, displayProductName)
                      }
                      className="inline-flex items-center px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-xs font-medium hover:bg-blue-500/20 transition-colors whitespace-nowrap"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5 mr-1" /> Đánh
                      giá
                    </button>
                  )}

                  {/* LOGIC HIỂN THỊ BADGE ĐÃ ĐÁNH GIÁ */}
                  {order.status === "DELIVERED" && detail.isReviewed && (
                    <span className="inline-flex items-center text-xs text-green-400 font-medium px-2 py-1 bg-green-500/10 rounded-md border border-green-500/20 whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Đã đánh giá
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tổng kết */}
        <div className="border-t border-vercel-border pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-vercel-muted">
            <span>Tạm tính</span>
            <span>{order.totalAmount.toLocaleString("vi-VN")} ₫</span>
          </div>
          <div className="flex justify-between text-green-400">
            <span>Voucher giảm giá</span>
            <span>- {order.discountAmount.toLocaleString("vi-VN")} ₫</span>
          </div>
          <div className="flex justify-between text-base font-bold text-vercel-text pt-2 border-t border-vercel-border/50">
            <span>Thành tiền</span>
            <span>{order.finalAmount.toLocaleString("vi-VN")} ₫</span>
          </div>
        </div>
      </div>

      {/* RENDER MODAL ĐÁNH GIÁ TẠI ĐÂY */}
      {selectedProduct && (
        <ReviewModal
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          onSuccess={() => fetchOrderDetail()} // Gọi lại API để cờ isReviewed nhảy sang true
          orderCode={order.code}
          productId={selectedProduct.id}
          productName={selectedProduct.name}
        />
      )}
    </div>
  );
}
