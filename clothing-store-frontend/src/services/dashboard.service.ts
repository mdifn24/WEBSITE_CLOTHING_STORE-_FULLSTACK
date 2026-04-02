// src/services/dashboard.service.ts
import api from "./api";
import type { ApiResponse } from "../types/common.type";
import type { DashboardResponse } from "../types/dashboard.type";

export const dashboardService = {
  getOverview: async (): Promise<DashboardResponse> => {
    const response =
      await api.get<ApiResponse<DashboardResponse>>("/admin/dashboard");
    return response.data.data;
  },
};
