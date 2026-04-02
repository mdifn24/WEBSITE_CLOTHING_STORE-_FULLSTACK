// src/types/customer.type.ts
export interface CustomerAdminResponse {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  enabled: boolean;
  totalSpent?: number;
  createdAt: string;
}

// Map theo Entity User.java trả về từ API getById
export interface CustomerDetail {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: string;
  enabled: boolean;
  accountLocked: boolean;
  failedLoginAttempts: number;
  createdAt: string;
  updatedAt: string;
}
