// src/pages/customer/account/Reviews.tsx
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  MessageSquareX,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { reviewService } from "../../../services/review.service";
import type { Review, ReviewStatus } from "../../../types/review.type";

const getReviewStatusConfig = (status: ReviewStatus) => {
  switch (status) {
    case "PENDING":
      return {
        label: "Chờ duyệt",
        icon: <Clock className="w-3.5 h-3.5 mr-1" />,
        color: "text-yellow-500",
        bg: "bg-yellow-500/10",
        border: "border-yellow-500/20",
      };
    case "APPROVED":
      return {
        label: "Đã hiển thị",
        icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />,
        color: "text-green-500",
        bg: "bg-green-500/10",
        border: "border-green-500/20",
      };
    case "REJECTED":
      return {
        label: "Bị từ chối",
        icon: <XCircle className="w-3.5 h-3.5 mr-1" />,
        color: "text-red-500",
        bg: "bg-red-500/10",
        border: "border-red-500/20",
      };
    default:
      return {
        label: status,
        icon: null,
        color: "text-vercel-muted",
        bg: "bg-vercel-dark",
        border: "border-vercel-border",
      };
  }
};

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await reviewService.getMyReviews({ page: 0, size: 50 });
      setReviews(data.content);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  if (isLoading)
    return (
      <div className="text-vercel-muted p-6">Đang tải lịch sử đánh giá...</div>
    );

  return (
    <div>
      <h2 className="text-xl font-bold text-vercel-text mb-6">
        Đánh giá của tôi
      </h2>

      {reviews.length === 0 ? (
        <div className="text-center py-16">
          <MessageSquareX className="w-16 h-16 text-vercel-muted mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium text-vercel-text mb-2">
            Bạn chưa viết đánh giá nào
          </h3>
          <p className="text-vercel-muted text-sm mb-6">
            Hãy chia sẻ trải nghiệm của bạn sau khi mua hàng nhé!
          </p>
          <Link
            to="/account/orders"
            className="inline-flex items-center px-6 py-2.5 bg-vercel-text text-vercel-dark font-medium rounded-lg hover:bg-white transition-colors"
          >
            Đánh giá đơn hàng ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => {
            const statusConfig = getReviewStatusConfig(review.status);

            return (
              <div
                key={review.id}
                className="bg-vercel-dark border border-vercel-border rounded-xl p-5 hover:border-vercel-muted transition-colors"
              >
                {/* Header Card */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Link
                      to={`/products/${review.productId}`}
                      className="font-bold text-vercel-text hover:text-blue-400 transition-colors"
                    >
                      {review.productName}
                    </Link>
                    <div className="flex items-center mt-1">
                      <div className="flex mr-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${star <= review.rating ? "fill-yellow-500 text-yellow-500" : "text-gray-600"}`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-vercel-muted">
                        {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`flex items-center px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded border ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border}`}
                  >
                    {statusConfig.icon} {statusConfig.label}
                  </span>
                </div>

                {/* Nội dung đánh giá */}
                <div className="bg-vercel-card rounded-lg p-4 border border-vercel-border/50">
                  {review.title && (
                    <h4 className="font-bold text-sm text-vercel-text mb-2">
                      {review.title}
                    </h4>
                  )}
                  <p className="text-sm text-vercel-muted whitespace-pre-line">
                    {review.content}
                  </p>

                  {/* Ảnh đính kèm */}
                  {review.imageUrls && review.imageUrls.length > 0 && (
                    <div className="flex gap-2 mt-4 overflow-x-auto pb-2 custom-scrollbar">
                      {review.imageUrls.map((img, idx) => (
                        <a
                          key={idx}
                          href={img}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-shrink-0"
                        >
                          <img
                            src={img}
                            alt={`Review ${idx}`}
                            className="w-16 h-16 object-cover rounded-md border border-vercel-border hover:opacity-80 transition-opacity"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Lý do từ chối (nếu có) */}
                {review.status === "REJECTED" && review.rejectReason && (
                  <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block mb-0.5">
                        Lý do từ chối:
                      </span>
                      <span className="opacity-90">{review.rejectReason}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
