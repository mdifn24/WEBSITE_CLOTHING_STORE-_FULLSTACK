// src/pages/admin/OrderDetail.tsx
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, CreditCard, Package } from "lucide-react";
import { orderService } from "../../services/order.service";
import type { Order, OrderStatus } from "../../types/order.type";
import { formatCurrency } from "../../utils/format";
import { getStatusColor, getStatusText } from "../../utils/order";
import axios from "axios";

export default function OrderDetail() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // FIX: Wrap hàm gọi API vào useCallback để cho vào mảng dependency an toàn
  const fetchOrder = useCallback(async () => {
    if (!code) return;
    try {
      setIsLoading(true);
      const data = await orderService.getByCode(code);
      setOrder(data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải đơn hàng: " + err.response?.data?.message);
      navigate("/admin/orders");
    } finally {
      setIsLoading(false);
    }
  }, [code, navigate]);

  // FIX: Đã đưa fetchOrder vào mảng dependency
  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleUpdateStatus = async (
    newStatus: OrderStatus,
    confirmMessage: string,
  ) => {
    if (!window.confirm(confirmMessage)) return;
    try {
      await orderService.updateStatus(order!.code, newStatus);
      alert("Cập nhật trạng thái thành công!");
      fetchOrder(); // Reload lại đơn hàng để cập nhật trạng thái mới
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) alert("Lỗi: " + err.response?.data?.message);
    }
  };

  if (isLoading || !order)
    return (
      <div className="text-center p-10 text-vercel-muted">
        Đang tải chi tiết đơn hàng...
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate("/admin/orders")}
          className="p-2 bg-vercel-card border border-vercel-border rounded-md text-vercel-muted hover:text-vercel-text transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-vercel-text flex items-center">
            Chi tiết đơn hàng #{order.code}
            <span
              className={`ml-4 px-3 py-1 text-sm rounded border ${getStatusColor(order.status)}`}
            >
              {getStatusText(order.status)}
            </span>
          </h1>
          <p className="text-vercel-muted text-sm mt-1">
            Ngày đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-6">
          <div className="bg-vercel-card border border-vercel-border rounded-lg p-5">
            <h3 className="font-semibold text-vercel-text mb-4 border-b border-vercel-border pb-2 flex items-center">
              <MapPin className="w-4 h-4 mr-2" /> Giao hàng
            </h3>
            <div className="space-y-2 text-sm text-vercel-muted">
              <p>
                <span className="font-medium text-vercel-text">
                  Khách hàng:
                </span>{" "}
                {order.customerName}
              </p>
              <p>
                <span className="font-medium text-vercel-text">SĐT:</span>{" "}
                {order.customerPhone}
              </p>
              {order.customerEmail && (
                <p>
                  <span className="font-medium text-vercel-text">Email:</span>{" "}
                  {order.customerEmail}
                </p>
              )}
              <p>
                <span className="font-medium text-vercel-text">Địa chỉ:</span>{" "}
                {order.shippingAddress}
              </p>
              {order.note && (
                <p className="mt-4 p-2 bg-vercel-dark rounded text-yellow-500/80 border border-yellow-500/20 italic">
                  "Ghi chú: {order.note}"
                </p>
              )}
            </div>
          </div>

          <div className="bg-vercel-card border border-vercel-border rounded-lg p-5">
            <h3 className="font-semibold text-vercel-text mb-4 border-b border-vercel-border pb-2 flex items-center">
              <CreditCard className="w-4 h-4 mr-2" /> Thanh toán
            </h3>
            <div className="space-y-2 text-sm text-vercel-muted">
              <p>
                <span className="font-medium text-vercel-text">
                  Phương thức:
                </span>{" "}
                {order.paymentMethod}
              </p>
              <p>
                <span className="font-medium text-vercel-text">
                  Trạng thái:{" "}
                </span>
                {order.paymentStatus === "PAID" ? (
                  <span className="text-green-400">Đã thanh toán</span>
                ) : (
                  <span className="text-yellow-500">
                    {order.paymentMethod === "COD"
                      ? "Thanh toán khi nhận hàng (COD)"
                      : "Chưa thanh toán (Chờ VNPAY)"}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="bg-vercel-card border border-vercel-border rounded-lg p-5">
            <h3 className="font-semibold text-vercel-text mb-4 border-b border-vercel-border pb-2">
              Xử lý đơn
            </h3>
            <div className="space-y-3">
              {order.status === "PENDING" && (
                <>
                  <button
                    onClick={() =>
                      handleUpdateStatus(
                        "CONFIRMED",
                        "Bạn xác nhận duyệt đơn hàng này?",
                      )
                    }
                    className="w-full py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded font-medium hover:bg-blue-500/20 transition-colors"
                  >
                    Duyệt - Xác nhận đơn
                  </button>
                  <button
                    onClick={() =>
                      handleUpdateStatus("CANCELLED", "Hủy đơn hàng này?")
                    }
                    className="w-full py-2 text-vercel-muted hover:text-red-400 font-medium"
                  >
                    Hủy đơn hàng
                  </button>
                </>
              )}
              {order.status === "CONFIRMED" && (
                <>
                  <button
                    onClick={() =>
                      handleUpdateStatus(
                        "PROCESSING",
                        "Chuyển sang Đang chuẩn bị hàng?",
                      )
                    }
                    className="w-full py-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded font-medium hover:bg-purple-500/20 transition-colors"
                  >
                    Đang chuẩn bị hàng
                  </button>
                  <button
                    onClick={() =>
                      handleUpdateStatus("CANCELLED", "Hủy đơn hàng này?")
                    }
                    className="w-full py-2 text-vercel-muted hover:text-red-400 font-medium"
                  >
                    Hủy đơn hàng
                  </button>
                </>
              )}
              {order.status === "PROCESSING" && (
                <button
                  onClick={() =>
                    handleUpdateStatus(
                      "SHIPPING",
                      "Bàn giao cho đơn vị vận chuyển?",
                    )
                  }
                  className="w-full py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded font-medium hover:bg-indigo-500/20 transition-colors"
                >
                  Bắt đầu giao hàng
                </button>
              )}
              {order.status === "SHIPPING" && (
                <>
                  <button
                    onClick={() =>
                      handleUpdateStatus(
                        "DELIVERED",
                        "Xác nhận khách đã nhận hàng?",
                      )
                    }
                    className="w-full py-2 bg-green-500/10 text-green-400 border border-green-500/20 rounded font-medium hover:bg-green-500/20 transition-colors"
                  >
                    Giao thành công
                  </button>
                  <button
                    onClick={() =>
                      handleUpdateStatus(
                        "CANCELLED",
                        "Xác nhận giao hàng thất bại (Hủy đơn)?",
                      )
                    }
                    className="w-full py-2 text-vercel-muted hover:text-red-400 font-medium mt-2"
                  >
                    Giao thất bại (Hủy)
                  </button>
                </>
              )}
              {order.status === "RETURN_REQUESTED" && (
                <>
                  <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded text-sm text-orange-400 mb-3">
                    <p className="font-bold mb-1">Khách yêu cầu trả hàng!</p>
                    Lý do: {order.cancelReason}
                  </div>
                  <button
                    onClick={() =>
                      handleUpdateStatus(
                        "RETURN_APPROVED",
                        "Chấp nhận trả hàng và cộng lại tồn kho?",
                      )
                    }
                    className="w-full py-2 bg-slate-500/10 text-slate-400 border border-slate-500/20 rounded font-medium hover:bg-slate-500/20 transition-colors"
                  >
                    Duyệt trả hàng
                  </button>
                  <button
                    onClick={() =>
                      handleUpdateStatus(
                        "DELIVERED",
                        "Từ chối trả hàng (Đơn về lại trạng thái Giao thành công)?",
                      )
                    }
                    className="w-full py-2 text-vercel-muted hover:text-red-400 font-medium mt-2"
                  >
                    Từ chối trả hàng
                  </button>
                </>
              )}
              {(order.status === "DELIVERED" ||
                order.status === "CANCELLED" ||
                order.status === "RETURN_APPROVED") && (
                <div className="text-center text-vercel-muted text-sm py-2 bg-vercel-dark rounded border border-vercel-border">
                  Đơn hàng đã đóng. Không thể xử lý thêm.
                  {order.cancelReason && (
                    <p className="mt-2 text-red-400">
                      Lý do: {order.cancelReason}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="bg-vercel-card border border-vercel-border rounded-lg p-5">
            <h3 className="font-semibold text-vercel-text mb-4 border-b border-vercel-border pb-2 flex items-center">
              <Package className="w-4 h-4 mr-2" /> Sản phẩm (
              {order.orderDetails.length})
            </h3>

            <div className="space-y-4 mb-6">
              {order.orderDetails.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b border-vercel-border/50 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-vercel-dark rounded border border-vercel-border flex items-center justify-center text-xs text-vercel-muted font-medium">
                      #{item.productVariant.id}
                    </div>
                    <div>
                      <p className="text-vercel-text font-medium text-sm line-clamp-1">
                        Biến thể ID: #{item.productVariant.id}
                      </p>
                      <p className="text-vercel-muted text-xs mt-1">
                        Phân loại: {item.productVariant.color} - Size:{" "}
                        {item.productVariant.size}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-vercel-text text-sm">
                      {formatCurrency(item.priceAtPurchase)}{" "}
                      <span className="text-vercel-muted text-xs">
                        x {item.quantity}
                      </span>
                    </p>
                    <p className="text-vercel-text font-medium mt-1">
                      {formatCurrency(item.priceAtPurchase * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-vercel-border pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-vercel-muted">
                <span>Tạm tính</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-green-400">
                <span>Voucher giảm giá</span>
                <span>- {formatCurrency(order.discountAmount)}</span>
              </div>
              <div className="flex justify-between text-vercel-text font-bold text-lg pt-2 border-t border-vercel-border border-dashed mt-2">
                <span>Tổng cộng</span>
                <span>{formatCurrency(order.finalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
