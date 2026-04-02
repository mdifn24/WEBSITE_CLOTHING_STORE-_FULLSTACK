// src/services/profile.service.ts
import api from "./api";
import type { ApiResponse } from "../types/common.type";
import type {
  UserProfile,
  ProfileUpdateRequest,
  Address,
  AddressRequest,
} from "../types/profile.type";

export const profileService = {
  // --- THÔNG TIN CÁ NHÂN ---
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get<ApiResponse<UserProfile>>("/profile");
    return response.data.data;
  },

  updateProfile: async (data: ProfileUpdateRequest): Promise<void> => {
    // ĐÃ FIX: Không dùng any. Ép kiểu về UserProfile theo đúng Backend trả về
    await api.put<ApiResponse<UserProfile>>("/profile", data);
  },

  // --- ĐỊA CHỈ ---
  getAddresses: async (): Promise<Address[]> => {
    const response =
      await api.get<ApiResponse<Address[]>>("/profile/addresses");
    return response.data.data;
  },

  addAddress: async (data: AddressRequest): Promise<Address> => {
    const response = await api.post<ApiResponse<Address>>(
      "/profile/addresses",
      data,
    );
    return response.data.data;
  },

  updateAddress: async (id: number, data: AddressRequest): Promise<Address> => {
    const response = await api.put<ApiResponse<Address>>(
      `/profile/addresses/${id}`,
      data,
    );
    return response.data.data;
  },

  deleteAddress: async (id: number): Promise<void> => {
    // ĐÃ FIX: Không dùng any. Backend trả về ApiResponse<String> với data = null
    await api.delete<ApiResponse<null>>(`/profile/addresses/${id}`);
  },
};
