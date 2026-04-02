// src/pages/admin/OrderManagement.tsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { orderService } from "../../services/order.service";
import type { Order, OrderStatus } from "../../types/order.type";
import { formatCurrency } from "../../utils/format";
import { getStatusColor, getStatusText } from "../../utils/order";
import axios from "axios";

export default function OrderManagement() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await orderService.getAll({
        keyword: keyword || undefined,
        status: statusFilter || undefined,
        page,
        size: 10,
        sortBy: "createdAt",
        sortDir: "desc",
      });
      setOrders(data.content);
      setTotalPages(data.totalPages);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải đơn hàng: " + err.response?.data?.message);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, statusFilter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchOrders();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">Orders</h1>
          <p className="text-vercel-muted text-sm mt-1">
            Quản lý và xử lý đơn hàng
          </p>
        </div>
      </div>

      <div className="bg-vercel-card border border-vercel-border rounded-lg p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearch} className="relative w-full md:w-1/3">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-vercel-muted" />
          </div>
          <input
            type="text"
            placeholder="Mã đơn, Tên KH, SĐT..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm"
          />
        </form>

        {/* FIX: Ép kiểu an toàn (OrderStatus | "") thay vì dùng any */}
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as OrderStatus | "");
            setPage(0);
          }}
          className="block w-full md:w-48 px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm appearance-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="PENDING">Chờ xác nhận</option>
          <option value="CONFIRMED">Đã xác nhận</option>
          <option value="PROCESSING">Đang chuẩn bị</option>
          <option value="SHIPPING">Đang giao hàng</option>
          <option value="DELIVERED">Giao thành công</option>
          <option value="RETURN_REQUESTED">Yêu cầu trả hàng</option>
          <option value="CANCELLED">Đã hủy</option>
        </select>
      </div>

      <div className="bg-vercel-card border border-vercel-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-6 py-4 font-medium">Mã đơn</th>
                <th className="px-6 py-4 font-medium">Khách hàng</th>
                <th className="px-6 py-4 font-medium">Ngày đặt</th>
                <th className="px-6 py-4 font-medium">Tổng tiền</th>
                <th className="px-6 py-4 font-medium">Trạng thái</th>
                <th className="px-6 py-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vercel-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Không tìm thấy đơn hàng.
                  </td>
                </tr>
              ) : (
                orders.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-vercel-hover/50 transition-colors"
                  >
                    <td className="px-6 py-4 font-mono font-medium text-vercel-text">
                      {item.code}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-vercel-text">
                        {item.customerName}
                      </div>
                      <div className="text-xs text-vercel-muted mt-0.5">
                        {item.customerPhone}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-vercel-muted">
                      {new Date(item.createdAt).toLocaleString("vi-VN")}
                    </td>
                    <td className="px-6 py-4 font-medium text-vercel-text">
                      {formatCurrency(item.finalAmount)}
                      <div className="text-xs text-vercel-muted mt-0.5 font-normal">
                        {item.paymentMethod} -{" "}
                        {item.paymentStatus === "PAID" ? "Đã trả" : "Chưa trả"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded border text-xs font-medium ${getStatusColor(item.status)}`}
                      >
                        {getStatusText(item.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => navigate(`/admin/orders/${item.code}`)}
                        className="text-vercel-text hover:text-blue-400 bg-vercel-dark border border-vercel-border px-3 py-1.5 rounded transition-colors flex items-center ml-auto"
                      >
                        <Eye className="w-4 h-4 mr-1.5" /> Xử lý
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-2 border border-vercel-border rounded bg-vercel-card text-vercel-muted hover:text-vercel-text disabled:opacity-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-vercel-muted px-2">
            Trang {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-2 border border-vercel-border rounded bg-vercel-card text-vercel-muted hover:text-vercel-text disabled:opacity-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
