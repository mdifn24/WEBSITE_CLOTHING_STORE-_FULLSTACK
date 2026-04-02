// src/services/contact.service.ts
import api from "./api";
import type { ApiResponse, PageResponse } from "../types/common.type";
import type { Contact, ContactStatus } from "../types/contact.type";

export const contactService = {
  // ==========================================
  // =============== ADMIN ====================
  // ==========================================
  getAll: async (params?: {
    status?: ContactStatus | "";
    keyword?: string;
    page?: number;
    size?: number;
  }): Promise<PageResponse<Contact>> => {
    const response = await api.get<ApiResponse<PageResponse<Contact>>>(
      "/admin/contacts",
      { params },
    );
    return response.data.data;
  },

  getById: async (id: number): Promise<Contact> => {
    const response = await api.get<ApiResponse<Contact>>(
      `/admin/contacts/${id}`,
    );
    return response.data.data;
  },

  reply: async (id: number, replyMessage: string): Promise<void> => {
    await api.post(`/admin/contacts/${id}/reply`, { replyMessage });
  },

  // ==========================================
  // =============== CUSTOMER =================
  // ==========================================
  submitContact: async (formData: FormData): Promise<string> => {
    const response = await api.post<ApiResponse<string>>("/contact", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data.message;
  },
};
