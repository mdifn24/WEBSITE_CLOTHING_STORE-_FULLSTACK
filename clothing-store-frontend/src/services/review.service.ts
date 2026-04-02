// src/services/review.service.ts
import api from "./api";
import type { ApiResponse, PageResponse } from "../types/common.type";
import type { Review, ReviewStatus } from "../types/review.type";

export const reviewService = {
  // ==========================================
  // =============== ADMIN ====================
  // ==========================================
  getAll: async (params?: {
    status?: ReviewStatus | "";
    keyword?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PageResponse<Review>> => {
    const response = await api.get<ApiResponse<PageResponse<Review>>>(
      "/admin/reviews",
      { params },
    );
    return response.data.data;
  },

  getById: async (id: number): Promise<Review> => {
    const response = await api.get<ApiResponse<Review>>(`/admin/reviews/${id}`);
    return response.data.data;
  },

  approve: async (id: number): Promise<void> => {
    await api.patch(`/admin/reviews/${id}/approve`);
  },

  reject: async (id: number, rejectReason: string): Promise<void> => {
    await api.patch(`/admin/reviews/${id}/reject`, { rejectReason });
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/reviews/${id}`);
  },

  // ==========================================
  // =============== CUSTOMER =================
  // ==========================================

  // Khách hàng xem lịch sử các Review mình đã viết
  getMyReviews: async (params?: {
    page?: number;
    size?: number;
  }): Promise<PageResponse<Review>> => {
    const response = await api.get<ApiResponse<PageResponse<Review>>>(
      "/reviews/my-reviews",
      { params },
    );
    return response.data.data;
  },

  // Dùng `FormData` vì Backend yêu cầu `MULTIPART_FORM_DATA_VALUE` để upload ảnh
  createReview: async (formData: FormData): Promise<Review> => {
    const response = await api.post<ApiResponse<Review>>("/reviews", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data.data;
  },

  // (Public) Xem các đánh giá của 1 sản phẩm ở ngoài Storefront
  getProductReviews: async (
    productId: number,
    params?: { page?: number; size?: number },
  ): Promise<PageResponse<Review>> => {
    const response = await api.get<ApiResponse<PageResponse<Review>>>(
      `/reviews/product/${productId}`,
      { params },
    );
    return response.data.data;
  },
};
