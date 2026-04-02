// src/components/customer/ProductCard.tsx
import { Link } from "react-router-dom";
import { Star, Eye } from "lucide-react";
import type { ProductResponse } from "../../types/product.type";

export default function ProductCard({ product }: { product: ProductResponse }) {
  // Lấy ảnh đại diện an toàn
  const avatar =
    product.images?.find((img) => img.isAvatar)?.imageUrl ||
    product.images?.[0]?.imageUrl ||
    "https://placehold.co/400x500?text=No+Image";

  // BẢO VỆ DỮ LIỆU SỐ
  const basePrice = product.basePrice || 0;

  // LOGIC CHUẨN: Tính giá khuyến mãi cho Sản phẩm mẹ
  let discountedPrice = basePrice;
  if (product.discountType && product.discountValue) {
    if (product.discountType === "FIXED_AMOUNT") {
      discountedPrice = Math.max(0, basePrice - product.discountValue);
    } else {
      discountedPrice = Math.max(
        0,
        basePrice - (basePrice * product.discountValue) / 100,
      );
    }
  }

  const soldQty = product.soldQuantity || 0;
  const rating = product.averageRating || 0;

  // TÍNH TỔNG TỒN KHO TỪ TẤT CẢ CÁC BIẾN THỂ (MÀU + SIZE)
  const totalStock =
    product.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;

  // Tính phần trăm giảm giá để hiện Badge
  const hasDiscount = discountedPrice < basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((basePrice - discountedPrice) / basePrice) * 100)
    : 0;

  return (
    <div className="group bg-vercel-card border border-vercel-border rounded-2xl overflow-hidden transition-all hover:border-vercel-muted hover:shadow-xl hover:-translate-y-1">
      {/* Khung Ảnh */}
      <div className="relative aspect-[4/5] overflow-hidden bg-vercel-dark">
        <img
          src={avatar}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Badge Giảm Giá */}
        {hasDiscount && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow-lg z-10">
            -{discountPercent}%
          </div>
        )}

        {/* Nút Hover View Mua Ngay */}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20">
          <Link
            to={`/products/${product.id}`}
            className="bg-vercel-text text-vercel-dark px-6 py-2 rounded-full font-bold flex items-center hover:scale-105 transition-transform"
          >
            <Eye className="w-4 h-4 mr-2" /> Xem / Mua ngay
          </Link>
        </div>
      </div>

      {/* Thông tin sản phẩm */}
      <div className="p-4">
        <h3 className="font-medium text-vercel-text text-sm mb-1 truncate hover:text-blue-400 transition-colors">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        <div className="flex items-center gap-2 mb-2">
          {hasDiscount ? (
            <>
              <span className="text-red-500 font-bold text-base">
                {discountedPrice.toLocaleString("vi-VN")} ₫
              </span>
              <span className="text-vercel-muted text-xs line-through">
                {basePrice.toLocaleString("vi-VN")} ₫
              </span>
            </>
          ) : (
            <span className="text-vercel-text font-bold text-base">
              {basePrice.toLocaleString("vi-VN")} ₫
            </span>
          )}
        </div>

        {/* HIỂN THỊ RÕ RÀNG: RATING - TỒN KHO - ĐÃ BÁN */}
        <div className="flex items-center justify-between text-[11px] text-vercel-muted mt-2">
          <div className="flex items-center text-yellow-500">
            <Star className="w-3 h-3 fill-current mr-1" />
            <span className="text-vercel-text font-medium">
              {rating > 0 ? rating : "Chưa có"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>
              Tồn: <strong className="text-vercel-text">{totalStock}</strong>
            </span>
            <div className="w-px h-3 bg-vercel-border"></div>
            <span>
              Đã bán: <strong className="text-vercel-text">{soldQty}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-vercel-card border border-vercel-border rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-[4/5] bg-vercel-dark"></div>
      <div className="p-4 space-y-3">
        <div className="h-4 bg-vercel-dark rounded w-3/4"></div>
        <div className="h-4 bg-vercel-dark rounded w-1/2"></div>
        <div className="flex justify-between pt-2">
          <div className="h-3 bg-vercel-dark rounded w-1/3"></div>
          <div className="h-3 bg-vercel-dark rounded w-1/4"></div>
        </div>
      </div>
    </div>
  );
}
