// src/utils/order.ts
import type { OrderStatus } from "../types/order.type";

export const getStatusColor = (status: OrderStatus) => {
  switch (status) {
    case "PENDING":
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    case "CONFIRMED":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "PROCESSING":
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    case "SHIPPING":
      return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
    case "DELIVERED":
      return "bg-green-500/10 text-green-400 border-green-500/20";
    case "RETURN_REQUESTED":
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    case "RETURN_APPROVED":
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    case "CANCELLED":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    default:
      return "bg-vercel-dark text-vercel-text border-vercel-border";
  }
};

export const getStatusText = (status: OrderStatus) => {
  switch (status) {
    case "PENDING":
      return "Chờ xác nhận";
    case "CONFIRMED":
      return "Đã xác nhận";
    case "PROCESSING":
      return "Đang chuẩn bị";
    case "SHIPPING":
      return "Đang giao hàng";
    case "DELIVERED":
      return "Giao thành công";
    case "RETURN_REQUESTED":
      return "Yêu cầu trả hàng";
    case "RETURN_APPROVED":
      return "Đã trả hàng";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return status;
  }
};
