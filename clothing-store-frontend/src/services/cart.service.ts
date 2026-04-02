// src/services/cart.service.ts
import api from "./api";
import type { ApiResponse } from "../types/common.type";
import type { CartResponse, CartItemRequest } from "../types/cart.type";

// Hàm hỗ trợ tự tạo Session ID cho khách vãng lai
const getSessionId = (): string => {
  let sessionId = localStorage.getItem("guestSessionId");
  if (!sessionId) {
    sessionId = crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).substring(2, 15);
    localStorage.setItem("guestSessionId", sessionId);
  }
  return sessionId;
};

const getHeaders = () => {
  const token = localStorage.getItem("accessToken");
  const headers: Record<string, string> = { "X-Session-Id": getSessionId() };

  // Nếu có token thì gửi kèm vào header Authorization
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
};

export const cartService = {
  getCart: async (): Promise<CartResponse> => {
    const response = await api.get<ApiResponse<CartResponse>>("/cart", {
      headers: getHeaders(),
    });
    return response.data.data;
  },

  addToCart: async (request: CartItemRequest): Promise<void> => {
    await api.post<ApiResponse<string>>("/cart/add", request, {
      headers: getHeaders(),
    });
  },

  updateQuantity: async (itemId: number, quantity: number): Promise<void> => {
    await api.put<ApiResponse<string>>(`/cart/update/${itemId}`, null, {
      headers: getHeaders(),
      params: { quantity },
    });
  },

  removeItem: async (itemId: number): Promise<void> => {
    await api.delete<ApiResponse<string>>(`/cart/remove/${itemId}`, {
      headers: getHeaders(),
    });
  },

  clearCart: async (): Promise<void> => {
    await api.delete<ApiResponse<string>>("/cart/clear", {
      headers: getHeaders(),
    });
  },
};
