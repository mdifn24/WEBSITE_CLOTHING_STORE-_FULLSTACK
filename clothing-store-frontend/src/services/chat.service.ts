// src/services/chat.service.ts
import api from "./api";
import type { ApiResponse, PageResponse } from "../types/common.type";
import type { ChatMessage, ChatRoomResponse } from "../types/chat.type";

export const chatService = {
  // ==========================================
  // =============== ADMIN ====================
  // ==========================================
  getChatRooms: async (
    page = 0,
    size = 50,
  ): Promise<PageResponse<ChatRoomResponse>> => {
    const response = await api.get<ApiResponse<PageResponse<ChatRoomResponse>>>(
      `/admin/chat/customers?page=${page}&size=${size}`,
    );
    return response.data.data;
  },

  getHistory: async (customerId: number): Promise<ChatMessage[]> => {
    const response = await api.get<ApiResponse<ChatMessage[]>>(
      `/admin/chat/${customerId}/history`,
    );
    return response.data.data;
  },

  markAsRead: async (customerId: number): Promise<void> => {
    await api.patch(`/admin/chat/${customerId}/read`);
  },

  // ==========================================
  // =============== CUSTOMER =================
  // ==========================================
  getMyHistory: async (): Promise<ChatMessage[]> => {
    const response = await api.get<ApiResponse<ChatMessage[]>>("/chat/history");
    return response.data.data;
  },
};
