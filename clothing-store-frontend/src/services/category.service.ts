// src/services/category.service.ts
import api from "./api";
import type { ApiResponse } from "../types/common.type";
import type { Category, CategoryRequest } from "../types/category.type";

export const categoryService = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<ApiResponse<Category[]>>("/categories");
    return response.data.data;
  },

  create: async (data: CategoryRequest): Promise<Category> => {
    const response = await api.post<ApiResponse<Category>>("/categories", data);
    return response.data.data;
  },

  update: async (id: number, data: CategoryRequest): Promise<Category> => {
    const response = await api.put<ApiResponse<Category>>(
      `/categories/${id}`,
      data,
    );
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
