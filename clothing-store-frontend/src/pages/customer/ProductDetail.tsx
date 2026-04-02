// src/pages/customer/ProductDetail.tsx
import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Star,
  ShoppingCart,
  ShieldCheck,
  Truck,
  RefreshCcw,
  Plus,
  Minus,
  MessageSquareX,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { productService } from "../../services/product.service";
import { cartService } from "../../services/cart.service";
import { reviewService } from "../../services/review.service";
import ProductCard from "../../components/customer/ProductCard";
import type { ProductResponse } from "../../types/product.type";
import type { Review } from "../../types/review.type";
import { AxiosError } from "axios";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductResponse | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductResponse[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- STATE CHO UI CHỌN MUA ---
  const [activeImage, setActiveImage] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"desc" | "review" | "related">(
    "desc",
  );

  // State Trạng thái Thêm vào giỏ
  const [isAdding, setIsAdding] = useState(false);
  const [toastMsg, setToastMsg] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [productData, reviewData] = await Promise.all([
        productService.getById(Number(id)),
        reviewService.getProductReviews(Number(id), { size: 50 }),
      ]);

      setProduct(productData);
      setReviews(reviewData.content);

      // Set ảnh mặc định
      const avatar =
        productData.images?.find((img) => img.isAvatar)?.imageUrl ||
        productData.images?.[0]?.imageUrl ||
        "";
      setActiveImage(avatar);

      // Load sản phẩm liên quan
      if (productData.category?.id) {
        const related = await productService.getAll({
          categoryId: productData.category.id,
          size: 4,
        });
        // Loại trừ sản phẩm hiện tại
        setRelatedProducts(
          related.content.filter((p) => p.id !== productData.id).slice(0, 4),
        );
      }
    } catch (error) {
      console.error(error);
      navigate("/products", { replace: true });
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchDetail();
    window.scrollTo({ top: 0, behavior: "smooth" });
    // Reset state khi đổi sản phẩm
    setSelectedColor("");
    setSelectedSize("");
    setQuantity(1);
    setToastMsg(null);
  }, [fetchDetail]);

  // --- TÍNH TOÁN BIẾN THỂ (VARIANTS) ---
  // Lọc màu sắc (Bỏ dấu cách thừa, gộp chung viết hoa/viết thường)
  const colors = useMemo(() => {
    if (!product?.variants) return [];
    const seen = new Set<string>();
    return product.variants.reduce((acc: string[], v) => {
      const normalized = v.color.trim().toLowerCase(); // Chuẩn hóa để so sánh
      if (!seen.has(normalized)) {
        seen.add(normalized);
        acc.push(v.color.trim()); // Giữ lại format gốc (đã bỏ dấu cách) để hiển thị
      }
      return acc;
    }, []);
  }, [product]);

  // Lọc kích cỡ (Bỏ dấu cách thừa)
  const sizes = useMemo(() => {
    if (!product?.variants) return [];
    const seen = new Set<string>();
    return product.variants.reduce((acc: string[], v) => {
      const normalized = v.size.trim().toLowerCase();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        acc.push(v.size.trim().toUpperCase()); // Thường size sẽ ép in hoa (S, M, L, XL) cho đẹp
      }
      return acc;
    }, []);
  }, [product]);

  // Tìm Biến thể đang được chọn (Phải so sánh chuẩn hóa)
  const matchedVariant = useMemo(() => {
    if (!product || !selectedColor || !selectedSize) return null;
    return (
      product.variants.find(
        (v) =>
          v.color.trim().toLowerCase() === selectedColor.trim().toLowerCase() &&
          v.size.trim().toLowerCase() === selectedSize.trim().toLowerCase(),
      ) || null
    );
  }, [product, selectedColor, selectedSize]);

  // ==========================================
  // LOGIC CHUẨN HIỂN THỊ GIÁ (PRODUCTION READY)
  // ==========================================

  // 1. Xác định Giá gốc (Base Price) để hiển thị (Có gạch ngang nếu Sale)
  const displayPrice = matchedVariant
    ? matchedVariant.price
    : product?.basePrice || 0;

  // 2. Xác định Giá chốt (Discounted Price)
  let displayDiscounted = displayPrice;

  if (matchedVariant && matchedVariant.discountedPrice !== undefined) {
    // TH1: Khách đã chọn Biến thể -> Lấy giá Sale chuẩn xác từ Backend gửi về
    displayDiscounted = matchedVariant.discountedPrice;
  } else if (product && product.discountType && product.discountValue) {
    // TH2: Khách chưa chọn Biến thể -> Lấy basePrice trừ đi % Khuyến mãi của SP mẹ để hiển thị mồi
    if (product.discountType === "FIXED_AMOUNT") {
      displayDiscounted = Math.max(0, displayPrice - product.discountValue);
    } else {
      displayDiscounted = Math.max(
        0,
        displayPrice - (displayPrice * product.discountValue) / 100,
      );
    }
  }

  const hasDiscount = displayDiscounted < displayPrice;

  const totalStock = useMemo(() => {
    return product?.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;
  }, [product]);

  // --- HANDLER HÀNH ĐỘNG ---
  const handleQuantity = (type: "inc" | "dec") => {
    if (type === "dec" && quantity > 1) setQuantity((prev) => prev - 1);
    const maxStock = matchedVariant ? matchedVariant.stock : 99;
    if (type === "inc" && quantity < maxStock) setQuantity((prev) => prev + 1);
  };

  const handleAddToCart = async (isBuyNow = false) => {
    setToastMsg(null);
    if (!matchedVariant) {
      setToastMsg({ type: "error", msg: "Vui lòng chọn Màu sắc và Kích cỡ!" });
      return;
    }
    if (matchedVariant.stock < quantity) {
      setToastMsg({ type: "error", msg: "Số lượng trong kho không đủ!" });
      return;
    }

    setIsAdding(true);
    try {
      await cartService.addToCart({
        productVariantId: matchedVariant.id,
        quantity,
      });
      setToastMsg({ type: "success", msg: "Đã thêm vào giỏ hàng thành công!" });

      if (isBuyNow) {
        navigate("/cart");
      }
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      setToastMsg({
        type: "error",
        msg: error.response?.data?.message || "Lỗi thêm giỏ hàng.",
      });
    } finally {
      setIsAdding(false);
      // Tự tắt thông báo sau 3s
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  if (isLoading || !product) {
    return (
      <div className="animate-pulse h-[600px] bg-vercel-dark rounded-xl mt-8"></div>
    );
  }

  return (
    <div className="py-8">
      {/* Toast Notification Tạm */}
      {toastMsg && (
        <div
          className={`fixed top-24 right-6 z-50 p-4 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce-in ${toastMsg.type === "success" ? "bg-green-500/90 text-white" : "bg-red-500/90 text-white"}`}
        >
          {toastMsg.type === "success" ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="font-medium text-sm">{toastMsg.msg}</span>
        </div>
      )}

      {/* ==========================================
          1. CHIA 2 CỘT: ẢNH (TRÁI) - THÔNG TIN (PHẢI)
      ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 mb-16">
        {/* CỘT TRÁI: GALLERY ẢNH */}
        <div className="space-y-4">
          <div className="aspect-[4/5] bg-vercel-card rounded-2xl border border-vercel-border overflow-hidden">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
              {product.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(img.imageUrl)}
                  className={`flex-shrink-0 w-20 h-24 rounded-lg overflow-hidden border-2 transition-colors ${activeImage === img.imageUrl ? "border-vercel-text" : "border-vercel-border opacity-70 hover:opacity-100"}`}
                >
                  <img
                    src={img.imageUrl}
                    alt="Thumbnail"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* CỘT PHẢI: THÔNG TIN MUA HÀNG */}
        <div className="flex flex-col">
          <div className="mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-vercel-muted">
              {product.category.name}
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-vercel-text mt-1">
              {product.name}
            </h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 mb-6 text-sm text-vercel-muted border-b border-vercel-border pb-6 flex-wrap">
            <div className="flex items-center text-yellow-500">
              <Star className="w-4 h-4 fill-current mr-1" />
              <span className="font-bold text-vercel-text mr-1">
                {product.averageRating > 0 ? product.averageRating : "0"}
              </span>
              ({product.totalReviews} đánh giá)
            </div>
            <div className="hidden sm:block w-px h-4 bg-vercel-border"></div>
            <span>
              Đã bán:{" "}
              <strong className="text-vercel-text">
                {product.soldQuantity || 0}
              </strong>
            </span>
            <div className="hidden sm:block w-px h-4 bg-vercel-border"></div>
            <span>
              Tồn kho:{" "}
              <strong className="text-vercel-text">{totalStock}</strong>
            </span>
            <div className="hidden sm:block w-px h-4 bg-vercel-border"></div>
            <span>Mã: {product.code}</span>
          </div>

          {/* Giá */}
          <div className="mb-8">
            <div className="flex items-end gap-4">
              <span className="text-3xl font-black text-red-500">
                {displayDiscounted.toLocaleString("vi-VN")} ₫
              </span>
              {hasDiscount && (
                <span className="text-lg text-vercel-muted line-through mb-1">
                  {displayPrice.toLocaleString("vi-VN")} ₫
                </span>
              )}
            </div>
          </div>

          {/* CHỌN MÀU */}
          <div className="mb-6">
            <h3 className="text-sm font-bold text-vercel-text mb-3">
              Màu sắc:{" "}
              <span className="font-normal text-vercel-muted">
                {selectedColor}
              </span>
            </h3>
            <div className="flex flex-wrap gap-3">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-5 py-2.5 rounded-xl border text-sm font-medium transition-all
                    ${selectedColor === color ? "bg-vercel-text text-vercel-dark border-vercel-text" : "bg-vercel-card text-vercel-text border-vercel-border hover:border-vercel-muted"}`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* CHỌN SIZE */}
          <div className="mb-8">
            <div className="flex justify-between items-end mb-3">
              <h3 className="text-sm font-bold text-vercel-text">
                Kích cỡ:{" "}
                <span className="font-normal text-vercel-muted">
                  {selectedSize}
                </span>
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {sizes.map((size) => {
                // Kiểm tra xem tổ hợp Màu + Size này có tồn tại không
                const isExist = product.variants.some(
                  (v) => v.color === selectedColor && v.size === size,
                );
                return (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    disabled={selectedColor !== "" && !isExist}
                    className={`w-14 h-12 rounded-xl border text-sm font-medium transition-all flex items-center justify-center
                      ${selectedSize === size ? "bg-vercel-text text-vercel-dark border-vercel-text" : "bg-vercel-card text-vercel-text border-vercel-border hover:border-vercel-muted"}
                      ${selectedColor !== "" && !isExist ? "opacity-30 cursor-not-allowed bg-vercel-dark" : ""}
                    `}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            {/* Hiển thị Tồn kho */}
            {matchedVariant && (
              <p className="text-xs text-green-400 mt-3 font-medium">
                Còn {matchedVariant.stock} sản phẩm trong kho
              </p>
            )}
            {selectedColor && selectedSize && !matchedVariant && (
              <p className="text-xs text-red-400 mt-3 font-medium">
                Phân loại này hiện đã hết hàng.
              </p>
            )}
          </div>

          {/* SỐ LƯỢNG */}
          <div className="flex items-center gap-4 mb-8">
            <h3 className="text-sm font-bold text-vercel-text">Số lượng:</h3>
            <div className="flex items-center bg-vercel-card border border-vercel-border rounded-xl">
              <button
                onClick={() => handleQuantity("dec")}
                className="w-10 h-10 flex items-center justify-center text-vercel-muted hover:text-vercel-text transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <div className="w-10 h-10 flex items-center justify-center text-sm font-bold text-vercel-text border-x border-vercel-border">
                {quantity}
              </div>
              <button
                onClick={() => handleQuantity("inc")}
                className="w-10 h-10 flex items-center justify-center text-vercel-muted hover:text-vercel-text transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* BUTTONS MUA HÀNG */}
          <div className="grid grid-cols-2 gap-4 mt-auto">
            <button
              onClick={() => handleAddToCart(false)}
              disabled={isAdding}
              className="py-4 bg-vercel-card border-2 border-vercel-text text-vercel-text font-bold rounded-xl hover:bg-vercel-text hover:text-vercel-dark transition-all disabled:opacity-50 flex items-center justify-center"
            >
              {isAdding ? (
                "Đang thêm..."
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5 mr-2" /> Thêm vào giỏ
                </>
              )}
            </button>
            <button
              onClick={() => handleAddToCart(true)}
              disabled={isAdding}
              className="py-4 bg-vercel-text border-2 border-vercel-text text-vercel-dark font-bold rounded-xl hover:bg-white hover:border-white transition-all disabled:opacity-50"
            >
              Mua ngay
            </button>
          </div>

          {/* Dịch vụ phụ */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-vercel-border/50">
            <div className="text-center">
              <ShieldCheck className="w-6 h-6 text-vercel-muted mx-auto mb-2" />
              <p className="text-[10px] text-vercel-muted uppercase">
                Bảo hành 1 đổi 1
              </p>
            </div>
            <div className="text-center">
              <Truck className="w-6 h-6 text-vercel-muted mx-auto mb-2" />
              <p className="text-[10px] text-vercel-muted uppercase">
                Miễn phí giao hàng
              </p>
            </div>
            <div className="text-center">
              <RefreshCcw className="w-6 h-6 text-vercel-muted mx-auto mb-2" />
              <p className="text-[10px] text-vercel-muted uppercase">
                Đổi trả 30 ngày
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ==========================================
          2. TABS: MÔ TẢ - ĐÁNH GIÁ - LIÊN QUAN
      ========================================== */}
      <div className="border-t border-vercel-border pt-12 mb-16">
        <div className="flex border-b border-vercel-border mb-8 overflow-x-auto custom-scrollbar">
          <button
            onClick={() => setActiveTab("desc")}
            className={`px-8 py-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === "desc" ? "text-vercel-text border-vercel-text" : "text-vercel-muted border-transparent hover:text-vercel-text"}`}
          >
            MÔ TẢ SẢN PHẨM
          </button>
          <button
            onClick={() => setActiveTab("review")}
            className={`px-8 py-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === "review" ? "text-vercel-text border-vercel-text" : "text-vercel-muted border-transparent hover:text-vercel-text"}`}
          >
            ĐÁNH GIÁ ({product.totalReviews})
          </button>
          <button
            onClick={() => setActiveTab("related")}
            className={`px-8 py-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === "related" ? "text-vercel-text border-vercel-text" : "text-vercel-muted border-transparent hover:text-vercel-text"}`}
          >
            SẢN PHẨM TƯƠNG TỰ
          </button>
        </div>

        {/* NỘI DUNG TABS */}
        <div className="min-h-[300px]">
          {/* Tab Mô tả */}
          {activeTab === "desc" && (
            <div className="max-w-4xl mx-auto prose prose-invert prose-p:text-vercel-muted prose-headings:text-vercel-text leading-relaxed whitespace-pre-line">
              {product.description || "Đang cập nhật mô tả cho sản phẩm này."}
            </div>
          )}

          {/* Tab Đánh giá */}
          {activeTab === "review" && (
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-6 p-6 bg-vercel-card border border-vercel-border rounded-2xl mb-8">
                <div className="text-center pr-6 border-r border-vercel-border">
                  <h3 className="text-4xl font-black text-vercel-text">
                    {product.averageRating > 0 ? product.averageRating : "5.0"}
                  </h3>
                  <div className="flex text-yellow-500 justify-center my-2">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  <p className="text-xs text-vercel-muted">
                    {product.totalReviews} Đánh giá
                  </p>
                </div>
                <div className="flex-1 text-sm text-vercel-muted">
                  Bạn có thể để lại đánh giá cùng hình ảnh thật trong mục{" "}
                  <Link to="/account/orders" className="...">
                    Lịch sử đơn hàng
                  </Link>{" "}
                  sau khi đã nhận được sản phẩm nhé!
                </div>
              </div>

              {reviews.length === 0 ? (
                <div className="text-center py-10 opacity-60">
                  <MessageSquareX className="w-12 h-12 text-vercel-muted mx-auto mb-3" />
                  <p className="text-vercel-muted">
                    Sản phẩm này chưa có đánh giá nào.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="pb-6 border-b border-vercel-border last:border-0"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-vercel-dark rounded-full flex items-center justify-center font-bold text-xs border border-vercel-border uppercase">
                            {review.authorName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-vercel-text text-sm">
                              {review.authorName.split("@")[0]}
                            </span>
                            <div className="flex text-yellow-500 mt-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-3 h-3 ${star <= review.rating ? "fill-current" : "text-gray-600"}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-vercel-muted">
                          {new Date(review.createdAt).toLocaleDateString(
                            "vi-VN",
                          )}
                        </span>
                      </div>
                      <p className="text-sm text-vercel-text mt-3">
                        {review.content}
                      </p>
                      {/* Ảnh review */}
                      {review.imageUrls && review.imageUrls.length > 0 && (
                        <div className="flex gap-3 mt-4">
                          {review.imageUrls.map((img, i) => (
                            <img
                              key={i}
                              src={img}
                              alt="review"
                              className="w-20 h-20 object-cover rounded-lg border border-vercel-border cursor-pointer hover:opacity-80"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab Tương tự */}
          {activeTab === "related" && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.length > 0 ? (
                relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))
              ) : (
                <p className="col-span-full text-center text-vercel-muted py-10">
                  Không có sản phẩm tương tự.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
