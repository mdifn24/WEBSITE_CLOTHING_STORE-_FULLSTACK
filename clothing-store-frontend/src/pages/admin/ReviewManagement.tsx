// src/pages/admin/ReviewManagement.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Star,
  Eye,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { reviewService } from "../../services/review.service";
import type { Review, ReviewStatus } from "../../types/review.type";
import axios from "axios";

// Helper component để render số sao
const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex text-yellow-500">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${star <= rating ? "fill-current" : "text-vercel-border"}`}
        />
      ))}
    </div>
  );
};

export default function ReviewManagement() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Filters
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "">("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Modal Detail & Reject action
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const fetchReviews = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await reviewService.getAll({
        keyword: keyword || undefined,
        status: statusFilter || undefined,
        page,
        size: 10,
        sortBy: "createdAt",
        sortDir: "desc",
      });
      setReviews(data.content);
      setTotalPages(data.totalPages);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải danh sách: " + err.response?.data?.message);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, statusFilter, page]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchReviews();
  };

  const openDetailModal = async (id: number) => {
    setIsModalOpen(true);
    setIsDetailLoading(true);
    setIsRejecting(false);
    setRejectReason("");
    try {
      const data = await reviewService.getById(id);
      setSelectedReview(data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải chi tiết: " + err.response?.data?.message);
      setIsModalOpen(false);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedReview) return;
    try {
      await reviewService.approve(selectedReview.id);
      alert("Đã duyệt đánh giá!");
      fetchReviews();
      setIsModalOpen(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi duyệt: " + err.response?.data?.message);
    }
  };

  const handleRejectSubmit = async () => {
    if (!selectedReview) return;
    if (!rejectReason.trim()) return alert("Vui lòng nhập lý do từ chối!");
    try {
      await reviewService.reject(selectedReview.id, rejectReason);
      alert("Đã từ chối đánh giá!");
      fetchReviews();
      setIsModalOpen(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi từ chối: " + err.response?.data?.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm(
        "Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này? Dữ liệu rating của sản phẩm sẽ được tính lại.",
      )
    )
      return;
    try {
      await reviewService.delete(id);
      fetchReviews();
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi xóa: " + err.response?.data?.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">Reviews</h1>
          <p className="text-vercel-muted text-sm mt-1">
            Quản lý và kiểm duyệt đánh giá sản phẩm
          </p>
        </div>
      </div>

      <div className="bg-vercel-card border border-vercel-border rounded-lg p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearch} className="relative w-full md:w-1/3">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-vercel-muted" />
          </div>
          <input
            type="text"
            placeholder="Tìm nội dung, người gửi..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as ReviewStatus | "");
            setPage(0);
          }}
          className="block w-full md:w-48 px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm appearance-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="PENDING">Chờ duyệt</option>
          <option value="APPROVED">Đã duyệt</option>
          <option value="REJECTED">Bị từ chối</option>
        </select>
      </div>

      <div className="bg-vercel-card border border-vercel-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-6 py-4 font-medium">Sản phẩm</th>
                <th className="px-6 py-4 font-medium">Đánh giá</th>
                <th className="px-6 py-4 font-medium">Nội dung (Trích đoạn)</th>
                <th className="px-6 py-4 font-medium">Trạng thái</th>
                <th className="px-6 py-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vercel-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Không có đánh giá nào.
                  </td>
                </tr>
              ) : (
                reviews.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-vercel-hover/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-vercel-text line-clamp-1 max-w-[200px]">
                        {item.productName}
                      </div>
                      <div className="text-xs text-vercel-muted mt-0.5">
                        Bởi: {item.authorName}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StarRating rating={item.rating} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-vercel-text line-clamp-2 max-w-sm">
                        {item.content}
                      </div>
                      {item.imageUrls && item.imageUrls.length > 0 && (
                        <span className="text-xs text-blue-400 mt-1 block">
                          Đính kèm {item.imageUrls.length} ảnh
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {item.status === "APPROVED" && (
                        <span className="px-2.5 py-1 rounded border border-green-500/20 bg-green-500/10 text-green-400 text-xs font-medium">
                          Đã duyệt
                        </span>
                      )}
                      {item.status === "PENDING" && (
                        <span className="px-2.5 py-1 rounded border border-yellow-500/20 bg-yellow-500/10 text-yellow-500 text-xs font-medium">
                          Chờ duyệt
                        </span>
                      )}
                      {item.status === "REJECTED" && (
                        <span className="px-2.5 py-1 rounded border border-red-500/20 bg-red-500/10 text-red-400 text-xs font-medium">
                          Từ chối
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={() => openDetailModal(item.id)}
                          className="text-vercel-muted hover:text-blue-400 transition-colors"
                          title="Xem chi tiết & Kiểm duyệt"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-vercel-muted hover:text-red-400 transition-colors"
                          title="Xóa vĩnh viễn"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-2 border border-vercel-border rounded bg-vercel-card text-vercel-muted hover:text-vercel-text disabled:opacity-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-vercel-muted px-2">
            Trang {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-2 border border-vercel-border rounded bg-vercel-card text-vercel-muted hover:text-vercel-text disabled:opacity-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* MODAL CHI TIẾT & KIỂM DUYỆT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-vercel-card border border-vercel-border rounded-xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-vercel-border">
              <h3 className="text-lg font-bold text-vercel-text flex items-center">
                Chi tiết đánh giá
                {selectedReview?.status === "PENDING" && (
                  <span className="ml-3 px-2 py-0.5 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded text-xs">
                    Cần duyệt
                  </span>
                )}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-vercel-muted hover:text-vercel-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {isDetailLoading || !selectedReview ? (
                <div className="text-center text-vercel-muted py-10">
                  Đang tải dữ liệu...
                </div>
              ) : (
                <>
                  {/* Thông tin metadata */}
                  <div className="grid grid-cols-2 gap-4 text-sm bg-vercel-dark p-4 rounded-lg border border-vercel-border">
                    <div className="col-span-2">
                      <p className="text-vercel-muted mb-1">
                        Sản phẩm đánh giá:
                      </p>
                      <p className="text-vercel-text font-medium text-base">
                        {selectedReview.productName}
                      </p>
                    </div>
                    <div>
                      <p className="text-vercel-muted mb-1">Khách hàng:</p>
                      <p className="text-vercel-text font-medium">
                        {selectedReview.authorName}
                      </p>
                    </div>
                    <div>
                      <p className="text-vercel-muted mb-1">Thời gian gửi:</p>
                      <p className="text-vercel-text font-medium">
                        {new Date(selectedReview.createdAt).toLocaleString(
                          "vi-VN",
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Nội dung đánh giá */}
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <StarRating rating={selectedReview.rating} />
                      <span className="font-bold text-vercel-text">
                        {selectedReview.title}
                      </span>
                    </div>
                    <div className="p-4 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text text-sm whitespace-pre-wrap leading-relaxed">
                      {selectedReview.content}
                    </div>
                  </div>

                  {/* Ảnh đính kèm */}
                  {selectedReview.imageUrls &&
                    selectedReview.imageUrls.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-vercel-text mb-3">
                          Ảnh thực tế khách chụp (
                          {selectedReview.imageUrls.length}):
                        </h4>
                        <div className="flex flex-wrap gap-4">
                          {selectedReview.imageUrls.map((url, idx) => (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="block border border-vercel-border rounded-lg overflow-hidden hover:border-vercel-text transition-colors"
                            >
                              <img
                                src={url}
                                alt="Review"
                                className="w-32 h-32 object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Hiển thị lý do từ chối nếu có */}
                  {selectedReview.status === "REJECTED" &&
                    selectedReview.rejectReason && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                        <p className="font-bold flex items-center mb-1">
                          <XCircle className="w-4 h-4 mr-2" /> Đã từ chối với lý
                          do:
                        </p>
                        {selectedReview.rejectReason}
                      </div>
                    )}

                  {/* Khung nhập lý do từ chối (Chỉ hiện khi bấm nút Reject) */}
                  {isRejecting && (
                    <div className="p-4 bg-vercel-dark border border-red-500/50 rounded-lg animate-in fade-in slide-in-from-top-2">
                      <label className="block text-sm font-medium text-red-400 mb-2">
                        Vui lòng nhập lý do từ chối đánh giá này:
                      </label>
                      <textarea
                        rows={3}
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Ví dụ: Hình ảnh chứa nội dung nhạy cảm..."
                        className="w-full px-3 py-2 border border-red-500/50 rounded-md bg-vercel-card text-vercel-text focus:outline-none focus:border-red-400 resize-none text-sm mb-3"
                      />
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => setIsRejecting(false)}
                          className="px-3 py-1.5 text-sm text-vercel-muted hover:text-vercel-text transition-colors"
                        >
                          Hủy
                        </button>
                        <button
                          onClick={handleRejectSubmit}
                          className="px-3 py-1.5 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded hover:bg-red-500/20 transition-colors font-medium"
                        >
                          Xác nhận Từ Chối
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Các nút Hành động */}
            <div className="p-6 border-t border-vercel-border flex justify-end items-center bg-vercel-card rounded-b-xl">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-vercel-muted hover:text-vercel-text transition-colors text-sm font-medium mr-auto"
              >
                Đóng
              </button>

              {selectedReview?.status === "PENDING" && !isRejecting && (
                <div className="flex space-x-3">
                  <button
                    onClick={() => setIsRejecting(true)}
                    className="flex items-center px-4 py-2 border border-red-500/50 text-red-400 rounded-md font-medium hover:bg-red-500/10 transition-colors text-sm"
                  >
                    <XCircle className="w-4 h-4 mr-2" /> TỪ CHỐI
                  </button>
                  <button
                    onClick={handleApprove}
                    className="flex items-center px-4 py-2 bg-green-500/10 border border-green-500/50 text-green-400 rounded-md font-bold hover:bg-green-500/20 transition-colors text-sm"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" /> DUYỆT ĐÁNH GIÁ
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
