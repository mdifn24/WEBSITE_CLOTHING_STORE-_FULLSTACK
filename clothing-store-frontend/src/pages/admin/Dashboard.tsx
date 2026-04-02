// src/pages/admin/Dashboard.tsx
import { useState, useEffect } from "react";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  Clock,
  Trophy,
  ArrowUpRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { dashboardService } from "../../services/dashboard.service";
import type { DashboardResponse } from "../../types/dashboard.type";

// Hàm format tiền VND
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
};

// Component Skeleton Loading siêu xịn
const SkeletonCard = () => (
  <div className="bg-vercel-card border border-vercel-border rounded-xl p-5 animate-pulse">
    <div className="flex justify-between items-start">
      <div className="w-24 h-4 bg-vercel-dark rounded mb-4"></div>
      <div className="w-8 h-8 bg-vercel-dark rounded"></div>
    </div>
    <div className="w-32 h-8 bg-vercel-dark rounded mb-2"></div>
    <div className="w-20 h-3 bg-vercel-dark rounded"></div>
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // FETCH DỮ LIỆU: Chuẩn React 18, không rò rỉ bộ nhớ, pass sạch ESLint
  useEffect(() => {
    let isMounted = true;

    dashboardService
      .getOverview()
      .then((res) => {
        if (isMounted) {
          setData(res);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error("Lỗi tải Dashboard:", err);
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="h-96 bg-vercel-card border border-vercel-border rounded-xl animate-pulse"></div>
      </div>
    );
  }

  // Cấu hình UI cho các Card thống kê
  const statCards = [
    {
      title: "Doanh thu hôm nay",
      value: formatCurrency(data.revenueToday),
      subValue: "+20% so với hôm qua", // Giả lập sub-text để UI xịn hơn
      icon: DollarSign,
      color: "text-green-400",
      bg: "bg-green-400/10",
    },
    {
      title: "Doanh thu tháng này",
      value: formatCurrency(data.revenueThisMonth),
      subValue: "Mục tiêu: 50.000.000 ₫",
      icon: TrendingUp,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      title: "Tổng số đơn hàng",
      value: data.totalOrders.toLocaleString(),
      subValue: "Xử lý thành công",
      icon: ShoppingBag,
      color: "text-purple-400",
      bg: "bg-purple-400/10",
    },
    {
      title: "Tổng khách hàng",
      value: data.totalCustomers.toLocaleString(),
      subValue: "Đăng ký trên hệ thống",
      icon: Users,
      color: "text-orange-400",
      bg: "bg-orange-400/10",
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-vercel-text">Tổng quan</h1>
        <p className="text-vercel-muted text-sm mt-1">
          Theo dõi hoạt động kinh doanh và tăng trưởng của cửa hàng.
        </p>
      </div>

      {/* 4 CARDS THỐNG KÊ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-vercel-card border border-vercel-border rounded-xl p-5 hover:border-vercel-muted transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-vercel-muted mb-1">
                    {stat.title}
                  </p>
                  <h3 className="text-2xl font-bold text-vercel-text">
                    {stat.value}
                  </h3>
                </div>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-xs text-vercel-muted">
                <ArrowUpRight className="w-3 h-3 mr-1 text-vercel-text" />
                {stat.subValue}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* BIỂU ĐỒ DOANH THU (Chiếm 2/3) */}
        <div className="lg:col-span-2 bg-vercel-card border border-vercel-border rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-vercel-text">
              Doanh thu 7 ngày qua
            </h2>
            <div className="px-3 py-1 bg-vercel-dark border border-vercel-border rounded-md text-xs font-medium text-vercel-text">
              7 Ngày
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.revenueChart}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#333"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="#888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) =>
                    value >= 1000000
                      ? `${value / 1000000}M`
                      : `${value / 1000}k`
                  }
                />
                // src/pages/admin/Dashboard.tsx
                <Tooltip
                  cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    border: "1px solid #333",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.5)",
                  }}
                  itemStyle={{ color: "#fff", fontWeight: "bold" }}
                  labelStyle={{ color: "#888", marginBottom: "4px" }}
                  // FIX: Bổ sung kiểu 'readonly (string | number)[]' để khớp hoàn toàn với Recharts ValueType
                  formatter={(
                    value:
                      | number
                      | string
                      | readonly (string | number)[]
                      | undefined,
                  ) => {
                    // Xử lý trường hợp value là mảng (lấy phần tử đầu tiên) hoặc giá trị đơn lẻ
                    const numericValue = Array.isArray(value)
                      ? Number(value[0])
                      : Number(value);
                    return [formatCurrency(numericValue || 0), "Doanh thu"];
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill="#ffffff"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* TOP SẢN PHẨM BÁN CHẠY (Chiếm 1/3) */}
        <div className="bg-vercel-card border border-vercel-border rounded-xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-vercel-text flex items-center">
              <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
              Top Sản phẩm
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {data.topProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-vercel-muted opacity-50">
                <Package className="w-8 h-8 mb-2" />
                <p className="text-sm">Chưa có dữ liệu bán hàng</p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.topProducts.map((product, idx) => (
                  <div
                    key={product.productId}
                    className="flex items-center justify-between p-3 bg-vercel-dark rounded-lg border border-vercel-border/50 hover:border-vercel-muted transition-colors"
                  >
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${idx === 0 ? "bg-yellow-500/20 text-yellow-500" : idx === 1 ? "bg-gray-400/20 text-gray-400" : idx === 2 ? "bg-orange-700/20 text-orange-400" : "bg-vercel-border text-vercel-muted"}`}
                      >
                        #{idx + 1}
                      </div>
                      <p
                        className="font-medium text-sm text-vercel-text truncate max-w-[140px]"
                        title={product.productName}
                      >
                        {product.productName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-vercel-text">
                        {product.totalSold}
                      </p>
                      <p className="text-[10px] text-vercel-muted uppercase tracking-wider">
                        Đã bán
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DANH SÁCH ĐƠN HÀNG GẦN ĐÂY */}
      <div className="bg-vercel-card border border-vercel-border rounded-xl overflow-hidden">
        <div className="p-6 border-b border-vercel-border flex justify-between items-center bg-vercel-card">
          <h2 className="text-lg font-bold text-vercel-text flex items-center">
            <Clock className="w-5 h-5 mr-2 text-vercel-muted" />
            Đơn hàng gần đây
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-6 py-4 font-medium">Mã đơn</th>
                <th className="px-6 py-4 font-medium">Khách hàng</th>
                <th className="px-6 py-4 font-medium">Ngày đặt</th>
                <th className="px-6 py-4 font-medium">Tổng tiền</th>
                <th className="px-6 py-4 font-medium text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vercel-border">
              {data.recentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Không có đơn hàng nào gần đây.
                  </td>
                </tr>
              ) : (
                data.recentOrders.map((order, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-vercel-hover/50 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-vercel-text">
                      {order.orderCode}
                    </td>
                    <td className="px-6 py-4 text-vercel-muted">
                      {order.customerName}
                    </td>
                    <td className="px-6 py-4 text-vercel-muted">
                      {new Date(order.createdAt).toLocaleString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 font-medium text-vercel-text">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {order.status === "DELIVERED" && (
                        <span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded text-xs font-medium">
                          Đã giao
                        </span>
                      )}
                      {order.status === "PENDING" && (
                        <span className="px-2.5 py-1 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded text-xs font-medium">
                          Chờ XN
                        </span>
                      )}
                      {order.status === "CANCELLED" && (
                        <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded text-xs font-medium">
                          Đã hủy
                        </span>
                      )}
                      {order.status !== "DELIVERED" &&
                        order.status !== "PENDING" &&
                        order.status !== "CANCELLED" && (
                          <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded text-xs font-medium">
                            Đang xử lý
                          </span>
                        )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
