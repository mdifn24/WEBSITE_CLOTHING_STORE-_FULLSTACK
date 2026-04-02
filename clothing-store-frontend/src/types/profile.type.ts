// src/types/profile.type.ts

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
  createdAt: string;
}

export interface ProfileUpdateRequest {
  fullName: string;
  phone: string;
}

export interface Address {
  id: number;
  receiverName: string;
  phone: string;
  fullAddress: string;
  isDefault: boolean;
  default: boolean; // Spring Boot đôi khi trả về 'default' thay vì 'isDefault'
}

export interface AddressRequest {
  receiverName: string;
  phone: string;
  fullAddress: string;
  isDefault: boolean;
}
