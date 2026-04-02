// src/types/product.type.ts
import type { Category } from "./category.type";

export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT";

export interface ProductImageResponse {
  id: number;
  imageUrl: string;
  isAvatar: boolean;
}

export interface ProductVariantResponse {
  id: number;
  color: string;
  size: string;
  stock: number;
  price: number;
  discountedPrice?: number;
}

export interface ProductResponse {
  id: number;
  code: string;
  name: string;
  description?: string;
  basePrice: number;
  category: Category;
  images: ProductImageResponse[];
  variants: ProductVariantResponse[];
  createdAt: string;
  discountType?: DiscountType; // Thêm để hiển thị UI
  discountValue?: number; // Thêm để hiển thị UI
  averageRating: number;
  totalReviews: number;
  soldQuantity: number;
}

export interface ProductVariantRequest {
  color: string;
  size: string;
  stock: number;
  price?: number; // Cập nhật: Cho phép undefined
}

export interface ProductRequest {
  code: string;
  name: string;
  description?: string;
  basePrice: number;
  categoryId: number;
  variants?: ProductVariantRequest[];
}

export interface BulkDiscountRequest {
  productIds?: number[];
  categoryId?: number;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
}
