// src/pages/customer/account/Orders.tsx
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ChevronRight, PackageX } from "lucide-react";
import { orderService } from "../../../services/order.service";
import type { Order } from "../../../types/order.type";
// FIX: Dùng chung util với Admin thay vì getOrderStatusConfig
import { getStatusColor, getStatusText } from "../../../utils/order";

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await orderService.getMyOrders({ page: 0, size: 50 });
      setOrders(data.content);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (isLoading)
    return (
      <div className="text-vercel-muted p-6">Đang tải lịch sử đơn hàng...</div>
    );

  return (
    <div>
      <h2 className="text-xl font-bold text-vercel-text mb-6">
        Đơn hàng của tôi
      </h2>
      {orders.length === 0 ? (
        <div className="text-center py-16">
          <PackageX className="w-16 h-16 text-vercel-muted mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium text-vercel-text mb-2">
            Bạn chưa có đơn hàng nào
          </h3>
          <p className="text-vercel-muted text-sm mb-6">
            Khám phá các sản phẩm mới nhất của chúng tôi ngay!
          </p>
          <Link
            to="/products"
            className="inline-flex items-center px-6 py-2.5 bg-vercel-text text-vercel-dark font-medium rounded-lg hover:bg-white transition-colors"
          >
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.code}
              className="bg-vercel-dark border border-vercel-border rounded-xl p-5 hover:border-vercel-muted transition-colors"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 pb-4 border-b border-vercel-border gap-3">
                <div className="flex items-center">
                  <ShoppingBag className="w-5 h-5 text-vercel-muted mr-3" />
                  <div>
                    <p className="text-sm font-bold text-vercel-text">
                      #{order.code}
                    </p>
                    <p className="text-xs text-vercel-muted mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </div>
                {/* ĐÃ FIX: Áp dụng hàm getStatus của Admin */}
                <span
                  className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded border ${getStatusColor(order.status)}`}
                >
                  {getStatusText(order.status)}
                </span>
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm text-vercel-muted">Tổng tiền:</p>
                  <p className="text-lg font-bold text-vercel-text">
                    {order.finalAmount.toLocaleString("vi-VN")} ₫
                  </p>
                </div>
                <Link
                  to={`/account/orders/${order.code}`}
                  className="flex items-center text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Xem chi tiết <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
