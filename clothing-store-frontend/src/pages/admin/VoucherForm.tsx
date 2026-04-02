// src/pages/admin/VoucherForm.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, CheckCircle2, Clock } from "lucide-react";
import { voucherService } from "../../services/voucher.service";
import type {
  VoucherRequest,
  UserVoucherResponse,
} from "../../types/voucher.type";
import axios from "axios";

export default function VoucherForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [isLoading, setIsLoading] = useState(false);
  const [usages, setUsages] = useState<UserVoucherResponse[]>([]);

  // Format datetime chuẩn cho input type="datetime-local" (YYYY-MM-DDThh:mm)
  const formatForInput = (dateString: string) => {
    return dateString ? dateString.slice(0, 16) : "";
  };

  const [formData, setFormData] = useState<VoucherRequest>({
    code: "",
    name: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: 0,
    minOrderValue: 0,
    maxDiscountAmount: 0,
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    if (isEdit && id) {
      setIsLoading(true);
      Promise.all([
        voucherService.getById(Number(id)),
        voucherService.getUsage(Number(id)), // Fetch danh sách khách hàng dùng voucher
      ])
        .then(([data, usageData]) => {
          setFormData({
            code: data.code,
            name: data.name,
            description: data.description || "",
            discountType: data.discountType,
            discountValue: data.discountValue,
            minOrderValue: data.minOrderValue,
            maxDiscountAmount: data.maxDiscountAmount || 0,
            startDate: formatForInput(data.startDate),
            endDate: formatForInput(data.endDate),
          });
          setUsages(usageData); // Lưu danh sách thống kê
        })
        .catch((err) => console.error(err))
        .finally(() => setIsLoading(false));
    }
  }, [id, isEdit]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;

    if (name === "code") {
      setFormData((prev) => ({
        ...prev,
        code: value.toUpperCase().replace(/\s/g, ""),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? (value === "" ? 0 : Number(value)) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      return alert("Ngày kết thúc phải sau ngày bắt đầu!");
    }

    // Tiền xử lý payload
    const payload = { ...formData };

    if (payload.discountType === "FIXED_AMOUNT") {
      payload.maxDiscountAmount = null;
    }

    // Đảm bảo đủ giây cho Spring Boot parse date
    if (payload.startDate.length === 16) payload.startDate += ":00";
    if (payload.endDate.length === 16) payload.endDate += ":00";

    try {
      setIsLoading(true);
      if (isEdit) {
        await voucherService.update(Number(id), payload);
        alert("Cập nhật thành công!");
      } else {
        await voucherService.create(payload);
        alert("Thêm voucher thành công!");
      }
      navigate("/admin/vouchers");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi: " + (err.response?.data?.message || "Kiểm tra lại dữ liệu"),
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && isEdit && !formData.code)
    return (
      <div className="text-center p-10 text-vercel-muted">
        Đang tải dữ liệu...
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate("/admin/vouchers")}
          className="p-2 bg-vercel-card border border-vercel-border rounded-md text-vercel-muted hover:text-vercel-text transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">
            {isEdit ? "Cập nhật Voucher" : "Tạo Voucher mới"}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-vercel-card border border-vercel-border rounded-lg p-6 space-y-6 shadow-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-lg font-medium text-vercel-text border-b border-vercel-border pb-2">
              Thông unit chung
            </h2>
            <div>
              <label className="block text-sm text-vercel-muted mb-1">
                Mã Voucher (Code) *
              </label>
              <input
                required
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="VD: SUMMER2024"
                className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text uppercase tracking-wider font-mono"
              />
            </div>
            <div>
              <label className="block text-sm text-vercel-muted mb-1">
                Tên chương trình *
              </label>
              <input
                required
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Khuyến mãi mùa hè"
                className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
              />
            </div>
            <div>
              <label className="block text-sm text-vercel-muted mb-1">
                Mô tả chi tiết
              </label>
              <textarea
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text resize-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-medium text-vercel-text border-b border-vercel-border pb-2">
              Cấu hình Giảm giá
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Loại giảm giá
                </label>
                <select
                  name="discountType"
                  value={formData.discountType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                >
                  <option value="PERCENTAGE">Phần trăm (%)</option>
                  <option value="FIXED_AMOUNT">Số tiền cố định</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Mức giảm *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  name="discountValue"
                  value={formData.discountValue}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Đơn tối thiểu (VNĐ) *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  name="minOrderValue"
                  value={formData.minOrderValue}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                />
              </div>

              {formData.discountType === "PERCENTAGE" && (
                <div>
                  <label className="block text-sm text-vercel-muted mb-1">
                    Giảm tối đa (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="maxDiscountAmount"
                    value={formData.maxDiscountAmount || 0}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Thời gian bắt đầu *
                </label>
                <input
                  required
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                />
              </div>
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Thời gian kết thúc *
                </label>
                <input
                  required
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-vercel-border flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full md:w-auto flex justify-center items-center py-2.5 px-6 rounded-md shadow-sm text-sm font-bold text-vercel-dark bg-vercel-text hover:bg-vercel-text/90 focus:outline-none disabled:opacity-50 transition-colors"
          >
            <Save className="w-5 h-5 mr-2" />
            {isLoading
              ? "Đang xử lý..."
              : isEdit
                ? "CẬP NHẬT VOUCHER"
                : "LƯU VOUCHER"}
          </button>
        </div>
      </form>

      {/* --- BẢNG THỐNG KÊ (CHỈ HIỆN KHI Ở CHẾ ĐỘ EDIT) --- */}
      {isEdit && (
        <div className="bg-vercel-card border border-vercel-border rounded-lg p-6 shadow-sm mt-8">
          <h2 className="text-lg font-medium text-vercel-text border-b border-vercel-border pb-3 mb-4">
            Thống kê sử dụng ({usages.filter((u) => u.isUsed).length}/
            {usages.length} đã dùng)
          </h2>

          {usages.length === 0 ? (
            <p className="text-vercel-muted text-sm text-center py-6">
              Chưa có khách hàng nào sở hữu Voucher này.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-vercel-border text-vercel-muted">
                  <tr>
                    <th className="pb-3 font-medium">Khách hàng (Email)</th>
                    <th className="pb-3 font-medium text-center">Trạng thái</th>
                    <th className="pb-3 font-medium text-right">
                      Ngày sử dụng
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-vercel-border/50">
                  {usages.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-vercel-dark/30 transition-colors"
                    >
                      <td className="py-3 text-vercel-text">
                        {u.customerEmail}
                      </td>
                      <td className="py-3 text-center">
                        {u.isUsed ? (
                          <span className="inline-flex items-center text-xs font-bold text-green-500 bg-green-500/10 px-2.5 py-1 rounded">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Đã
                            dùng
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-xs font-bold text-yellow-500 bg-yellow-500/10 px-2.5 py-1 rounded">
                            <Clock className="w-3.5 h-3.5 mr-1" /> Chưa dùng
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right text-vercel-muted">
                        {u.usedAt
                          ? new Date(u.usedAt).toLocaleString("vi-VN")
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
