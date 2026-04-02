// src/types/review.type.ts
export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Review {
  id: number;
  productId: number;
  productName: string;
  rating: number;
  title?: string;
  content: string;
  status: ReviewStatus;
  authorName: string;
  rejectReason?: string;
  imageUrls: string[];
  createdAt: string;
}
