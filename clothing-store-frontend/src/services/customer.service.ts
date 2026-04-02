// src/services/customer.service.ts
import api from "./api";
import type { ApiResponse, PageResponse } from "../types/common.type";
import type {
  CustomerAdminResponse,
  CustomerDetail,
} from "../types/customer.type";

export const customerService = {
  // Lấy danh sách có phân trang và filter
  getAll: async (params?: {
    keyword?: string;
    enabled?: boolean | "";
    minSpent?: number;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PageResponse<CustomerAdminResponse>> => {
    // Lọc bỏ giá trị rỗng của enabled để gửi lên Spring Boot chuẩn xác
    const cleanParams = { ...params };
    if (cleanParams.enabled === "") delete cleanParams.enabled;

    const response = await api.get<
      ApiResponse<PageResponse<CustomerAdminResponse>>
    >("/admin/customers", { params: cleanParams });
    return response.data.data;
  },

  // Lấy chi tiết khách hàng
  getById: async (id: number): Promise<CustomerDetail> => {
    const response = await api.get<ApiResponse<CustomerDetail>>(
      `/admin/customers/${id}`,
    );
    return response.data.data;
  },

  // Khóa/Mở khóa khách hàng
  toggleBlock: async (id: number): Promise<void> => {
    await api.patch(`/admin/customers/${id}/toggle-block`);
  },
};
