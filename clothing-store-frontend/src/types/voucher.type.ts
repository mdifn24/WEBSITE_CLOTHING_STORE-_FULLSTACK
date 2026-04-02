// src/types/voucher.type.ts
import type { DiscountType } from "./product.type"; // Tái sử dụng type từ product

export interface Voucher {
  id: number;
  code: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscountAmount?: number;
  startDate: string; // "YYYY-MM-DDTHH:mm:ss"
  endDate: string;
  active: boolean;
}

export interface VoucherRequest {
  code: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscountAmount?: number | null;
  startDate: string;
  endDate: string;
}

export interface AssignVoucherRequest {
  sendToAll: boolean;
  userIds: number[];
}

export interface UserVoucherResponse {
  id: number;
  customerEmail: string;
  isUsed: boolean;
  usedAt: string | null;
}
