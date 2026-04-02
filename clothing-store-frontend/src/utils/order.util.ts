// src/utils/order.util.ts
import type { OrderStatus } from "../types/order.type";

export const getOrderStatusConfig = (status: OrderStatus) => {
  switch (status) {
    case "PENDING":
      return {
        label: "Chờ xác nhận",
        color: "text-yellow-500",
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/20",
      };
    case "CONFIRMED":
      return {
        label: "Đã xác nhận",
        color: "text-blue-500",
        bg: "bg-blue-500/10",
        border: "border-blue-500/20",
      };
    case "PROCESSING":
      return {
        label: "Đang xử lý",
        color: "text-purple-500",
        bg: "bg-purple-500/10",
        border: "border-purple-500/20",
      };
    case "SHIPPING":
      return {
        label: "Đang giao",
        color: "text-indigo-500",
        bg: "bg-indigo-500/10",
        border: "border-indigo-500/20",
      };
    case "DELIVERED":
      return {
        label: "Thành công",
        color: "text-green-500",
        bg: "bg-green-500/10",
        border: "border-green-500/20",
      };
    case "CANCELLED":
      return {
        label: "Đã hủy",
        color: "text-red-500",
        bg: "bg-red-500/10",
        border: "border-red-500/20",
      };
    case "RETURN_REQUESTED":
      return {
        label: "Yêu cầu trả",
        color: "text-orange-500",
        bg: "bg-orange-500/10",
        border: "border-orange-500/20",
      };
    case "RETURN_APPROVED":
      return {
        label: "Đã trả hàng",
        color: "text-gray-500",
        bg: "bg-gray-500/10",
        border: "border-gray-500/20",
      };
    default:
      return {
        label: status,
        color: "text-vercel-muted",
        bg: "bg-vercel-dark",
        border: "border-vercel-border",
      };
  }
};
