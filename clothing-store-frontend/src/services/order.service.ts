// src/services/order.service.ts
import api from "./api";
import type { ApiResponse, PageResponse } from "../types/common.type";
import type { Order, OrderStatus, PaymentMethod } from "../types/order.type";

// Định nghĩa Interface cụ thể, KHÔNG DÙNG ANY
export interface CheckoutPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  note?: string;
  paymentMethod: PaymentMethod;
  voucherCode?: string | null;
}

export const orderService = {
  // ==========================================
  // =============== ADMIN ====================
  // ==========================================
  getAll: async (params?: {
    status?: OrderStatus | "";
    keyword?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PageResponse<Order>> => {
    const response = await api.get<ApiResponse<PageResponse<Order>>>(
      "/admin/orders",
      { params },
    );
    return response.data.data;
  },

  getByCode: async (code: string) => {
    const response = await api.get(`/admin/orders/detail/${code}`);
    return response.data.data;
  },
  updateStatus: async (code: string, newStatus: OrderStatus): Promise<void> => {
    await api.patch(`/admin/orders/${code}/status`, null, {
      params: { newStatus },
    });
  },

  // ==========================================
  // =============== CUSTOMER =================
  // ==========================================
  getMyOrders: async (params?: { page?: number; size?: number }) => {
    const response = await api.get("/orders/my-orders", { params });
    return response.data.data;
  },

  getMyOrderByCode: async (code: string) => {
    // ĐÃ FIX: Thêm chữ /detail/ vào URL
    const response = await api.get(`/orders/detail/${code}`);
    return response.data.data;
  },

  cancelOrder: async (code: string, reason: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      `/orders/${code}/cancel`,
      null,
      { params: { reason } },
    );
    return response.data.message;
  },

  requestReturn: async (code: string, reason: string): Promise<string> => {
    const response = await api.post<ApiResponse<string>>(
      `/orders/${code}/return`,
      null,
      { params: { reason } },
    );
    return response.data.message;
  },

  // Thay any bằng CheckoutPayload và ApiResponse<Order | string>
  checkout: async (
    payload: CheckoutPayload,
  ): Promise<ApiResponse<Order | string>> => {
    const sessionId = localStorage.getItem("guestSessionId") || "";
    const response = await api.post<ApiResponse<Order | string>>(
      "/orders/checkout",
      payload,
      {
        headers: { "X-Session-Id": sessionId },
      },
    );
    return response.data;
  },

  // Thay any bằng ApiResponse<string>
  verifyVNPay: async (queryString: string): Promise<ApiResponse<string>> => {
    const response = await api.get<ApiResponse<string>>(
      `/orders/vnpay-callback${queryString}`,
    );
    return response.data;
  },
};
