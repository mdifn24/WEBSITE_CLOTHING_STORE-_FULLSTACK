// src/services/product.service.ts
import api from "./api";
import type { ApiResponse, PageResponse } from "../types/common.type";
import type {
  ProductResponse,
  ProductRequest,
  BulkDiscountRequest,
  ProductVariantRequest,
  ProductVariantResponse,
} from "../types/product.type";

export const productService = {
  // 1. Dành cho KHÁCH HÀNG (Public - Khách vãng lai cũng xem được)
  getAll: async (params?: {
    keyword?: string;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    isSale?: boolean;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PageResponse<ProductResponse>> => {
    // TRẢ LẠI API PUBLIC CHO KHÁCH HÀNG
    const response = await api.get<ApiResponse<PageResponse<ProductResponse>>>(
      "/products",
      { params },
    );
    return response.data.data;
  },

  // 2. Dành riêng cho ADMIN (Cần Token)
  getAllForAdmin: async (params?: {
    keyword?: string;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    isSale?: boolean;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PageResponse<ProductResponse>> => {
    // API RIÊNG CỦA ADMIN
    const response = await api.get<ApiResponse<PageResponse<ProductResponse>>>(
      "/admin/products",
      { params },
    );
    return response.data.data;
  },

  // 2. Lấy chi tiết sản phẩm (Mới bổ sung)
  getById: async (id: number): Promise<ProductResponse> => {
    const response = await api.get(`/products/${id}`);
    return response.data.data;
  },

  // 3. Tạo sản phẩm
  create: async (
    request: ProductRequest,
    avatar?: File,
    images?: File[],
  ): Promise<void> => {
    const formData = new FormData();
    formData.append(
      "product",
      new Blob([JSON.stringify(request)], { type: "application/json" }),
    );
    if (avatar) formData.append("avatar", avatar);
    if (images && images.length > 0) {
      images.forEach((img) => formData.append("images", img));
    }
    await api.post<ApiResponse<string>>("/admin/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // 4. Sửa sản phẩm (PATCH) (Mới bổ sung)
  update: async (
    id: number,
    request?: ProductRequest,
    avatar?: File,
    images?: File[],
  ): Promise<ProductResponse> => {
    const formData = new FormData();
    if (request) {
      formData.append(
        "product",
        new Blob([JSON.stringify(request)], { type: "application/json" }),
      );
    }
    if (avatar) formData.append("avatar", avatar);
    if (images && images.length > 0) {
      images.forEach((img) => formData.append("images", img));
    }
    const response = await api.patch<ApiResponse<ProductResponse>>(
      `/admin/products/${id}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data.data;
  },

  // 5. Xóa sản phẩm
  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/products/${id}`);
  },

  // 6. Xóa ảnh lẻ của sản phẩm
  deleteImage: async (imageId: number): Promise<void> => {
    await api.delete(`/admin/products/images/${imageId}`);
  },

  // 7. Áp dụng giảm giá
  applyDiscount: async (request: BulkDiscountRequest): Promise<void> => {
    await api.post("/admin/products/apply-discount", request);
  },

  // 8. Gỡ bỏ giảm giá (Mới bổ sung)
  removeDiscount: async (
    productIds?: number[],
    categoryId?: number,
  ): Promise<void> => {
    await api.post("/admin/products/remove-discount", null, {
      params: {
        // Spring Boot nhận List bằng cách truyền các param giống nhau hoặc chuỗi cách nhau dấu phẩy
        productIds: productIds?.join(","),
        categoryId,
      },
    });
  },

  // --- CRUD BIẾN THỂ (VARIANTS) ---
  addVariant: async (
    productId: number,
    request: ProductVariantRequest,
  ): Promise<ProductVariantResponse> => {
    const response = await api.post<ApiResponse<ProductVariantResponse>>(
      `/admin/products/${productId}/variants`,
      request,
    );
    return response.data.data;
  },

  updateVariant: async (
    variantId: number,
    request: ProductVariantRequest,
  ): Promise<ProductVariantResponse> => {
    const response = await api.put<ApiResponse<ProductVariantResponse>>(
      `/admin/variants/${variantId}`,
      request,
    );
    return response.data.data;
  },

  deleteVariant: async (variantId: number): Promise<void> => {
    await api.delete(`/admin/variants/${variantId}`);
  },
};
