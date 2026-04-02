// src/types/cart.type.ts
export interface CartItemRequest {
  productVariantId: number;
  quantity: number;
}

export interface CartItemResponse {
  cartItemId: number;
  productVariantId: number;
  productName: string;
  color: string;
  size: string;
  stock: number;
  imageUrl: string;
  originalPrice: number;
  discountedPrice: number;
  quantity: number;
  itemTotal: number;
}

export interface CartResponse {
  cartId: number;
  items: CartItemResponse[];
  cartTotal: number;
}
