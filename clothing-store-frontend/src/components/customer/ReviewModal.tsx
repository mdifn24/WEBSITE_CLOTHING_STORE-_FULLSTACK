// src/components/review/ReviewModal.tsx
import { useState, useRef } from "react";
import { Star, X, Upload, XCircle } from "lucide-react";
import { reviewService } from "../../services/review.service";
import { AxiosError } from "axios";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  orderCode: string;
  productId: number;
  productName: string;
}

export default function ReviewModal({
  isOpen,
  onClose,
  onSuccess,
  orderCode,
  productId,
  productName,
}: ReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);

      if (images.length + selectedFiles.length > 5) {
        alert("Chỉ được tải lên tối đa 5 ảnh!");
        return;
      }

      const newImages = [...images, ...selectedFiles];
      setImages(newImages);

      // Tạo URL preview
      const newUrls = selectedFiles.map((file) => URL.createObjectURL(file));
      setPreviewUrls([...previewUrls, ...newUrls]);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);

    const newUrls = [...previewUrls];
    URL.revokeObjectURL(newUrls[index]); // Giải phóng bộ nhớ
    newUrls.splice(index, 1);
    setPreviewUrls(newUrls);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 10) {
      alert("Vui lòng nhập nội dung đánh giá ít nhất 10 ký tự.");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("productId", productId.toString());
      formData.append("orderCode", orderCode);
      formData.append("rating", rating.toString());
      if (title.trim()) formData.append("title", title.trim());
      formData.append("content", content.trim());

      images.forEach((file) => {
        formData.append("imageFiles", file);
      });

      await reviewService.createReview(formData);
      alert("Cảm ơn bạn đã đánh giá! Đánh giá đang chờ duyệt.");
      onSuccess(); // Triger load lại trang đơn hàng
      onClose();
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      alert(error.response?.data?.message || "Gửi đánh giá thất bại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-vercel-dark border border-vercel-border rounded-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-vercel-border">
          <h3 className="font-bold text-vercel-text text-lg">
            Đánh giá sản phẩm
          </h3>
          <button
            onClick={onClose}
            className="text-vercel-muted hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto custom-scrollbar">
          <p className="text-sm text-vercel-muted mb-4">
            Sản phẩm:{" "}
            <span className="font-medium text-vercel-text">{productName}</span>
          </p>

          <form id="review-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Chọn Sao */}
            <div className="flex justify-center space-x-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="focus:outline-none transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating
                        ? "fill-yellow-500 text-yellow-500"
                        : "text-gray-600"
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Tiêu đề */}
            <div>
              <label className="block text-sm font-medium text-vercel-text mb-1">
                Tiêu đề (Tùy chọn)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Áo rất đẹp, chất vải mát"
                className="w-full bg-vercel-card border border-vercel-border rounded-lg px-4 py-2 text-vercel-text text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Nội dung */}
            <div>
              <label className="block text-sm font-medium text-vercel-text mb-1">
                Nội dung <span className="text-red-500">*</span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                minLength={10}
                rows={4}
                placeholder="Hãy chia sẻ nhận xét của bạn về sản phẩm này nhé (tối thiểu 10 ký tự)..."
                className="w-full bg-vercel-card border border-vercel-border rounded-lg px-4 py-2 text-vercel-text text-sm focus:border-blue-500 focus:outline-none resize-none"
              />
            </div>

            {/* Upload Ảnh */}
            <div>
              <label className="block text-sm font-medium text-vercel-text mb-2">
                Thêm ảnh (Tối đa 5 ảnh)
              </label>
              <div className="flex flex-wrap gap-3">
                {previewUrls.map((url, idx) => (
                  <div key={idx} className="relative w-20 h-20 group">
                    <img
                      src={url}
                      alt="preview"
                      className="w-full h-full object-cover rounded-md border border-vercel-border"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute -top-2 -right-2 bg-black rounded-full text-vercel-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                ))}

                {images.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 flex flex-col items-center justify-center border-2 border-dashed border-vercel-border rounded-md text-vercel-muted hover:border-vercel-text hover:text-vercel-text transition-colors"
                  >
                    <Upload className="w-5 h-5 mb-1" />
                    <span className="text-[10px]">Thêm ảnh</span>
                  </button>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/jpeg, image/png, image/webp"
                  multiple
                  className="hidden"
                />
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-vercel-border flex justify-end gap-3 bg-vercel-dark">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-vercel-text hover:bg-vercel-card rounded-lg transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="review-form"
            disabled={isSubmitting}
            className="px-6 py-2 bg-vercel-text text-vercel-dark text-sm font-medium rounded-lg hover:bg-white transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
          </button>
        </div>
      </div>
    </div>
  );
}
