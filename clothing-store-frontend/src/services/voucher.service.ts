// src/services/voucher.service.ts
import api from "./api";
import type { ApiResponse, PageResponse } from "../types/common.type";
import type {
  Voucher,
  VoucherRequest,
  AssignVoucherRequest,
} from "../types/voucher.type";
import type { CustomerAdminResponse } from "../types/customer.type";

export const voucherService = {
  // ==========================================
  // =============== ADMIN ====================
  // ==========================================
  getAll: async (): Promise<Voucher[]> => {
    const response = await api.get<ApiResponse<Voucher[]>>("/admin/vouchers");
    return response.data.data;
  },

  getById: async (id: number): Promise<Voucher> => {
    const response = await api.get<ApiResponse<Voucher>>(
      `/admin/vouchers/${id}`,
    );
    return response.data.data;
  },

  create: async (request: VoucherRequest): Promise<Voucher> => {
    const response = await api.post<ApiResponse<Voucher>>(
      "/admin/vouchers",
      request,
    );
    return response.data.data;
  },

  update: async (id: number, request: VoucherRequest): Promise<Voucher> => {
    const response = await api.put<ApiResponse<Voucher>>(
      `/admin/vouchers/${id}`,
      request,
    );
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/vouchers/${id}`);
  },

  assign: async (id: number, request: AssignVoucherRequest): Promise<void> => {
    await api.post(`/admin/vouchers/${id}/assign`, request);
  },

  // --- CUSTOMER (Tạm để ở đây phục vụ việc Assign, sau này có module riêng thì chuyển) ---
  getCustomers: async (params?: {
    page?: number;
    size?: number;
    keyword?: string;
    enabled?: boolean;
  }): Promise<PageResponse<CustomerAdminResponse>> => {
    const response = await api.get<
      ApiResponse<PageResponse<CustomerAdminResponse>>
    >("/admin/customers", { params });
    return response.data.data;
  },

  getUsage: async (
    id: number,
  ): Promise<import("../types/voucher.type").UserVoucherResponse[]> => {
    const response = await api.get(`/admin/vouchers/${id}/users`);
    return response.data.data;
  },
  // ==========================================
  // =============== CUSTOMER =================
  // ==========================================
  getMyVouchers: async (): Promise<Voucher[]> => {
    // Gọi API GET /api/vouchers/my-vouchers
    const response = await api.get<ApiResponse<Voucher[]>>(
      "/vouchers/my-vouchers",
    );
    return response.data.data;
  },

  checkVoucher: async (code: string, orderTotal: number): Promise<number> => {
    const response = await api.get<ApiResponse<number>>("/vouchers/check", {
      params: { code, orderTotal },
    });
    return response.data.data; // Trả về số tiền được giảm
  },
};
