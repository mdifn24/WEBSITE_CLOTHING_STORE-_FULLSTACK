// src/types/order.type.ts
import type { ProductVariantResponse } from "./product.type";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPING"
  | "DELIVERED"
  | "RETURN_REQUESTED"
  | "RETURN_APPROVED"
  | "CANCELLED";
export type PaymentMethod = "COD" | "VNPAY";
export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

export interface OrderDetail {
  id: number;
  productVariant: ProductVariantResponse;
  quantity: number;
  priceAtPurchase: number;
  // THÊM 3 TRƯỜNG NÀY ĐỂ PHỤC VỤ TÍNH NĂNG ĐÁNH GIÁ
  productId: number;
  isReviewed: boolean;
  productName?: string; // Thêm nếu backend của bạn có truyền xuống
}

export interface Order {
  id: number;
  code: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  note?: string;
  cancelReason?: string;
  orderDetails: OrderDetail[];
  createdAt: string;
  updatedAt: string;
}
