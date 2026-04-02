// src/pages/admin/VoucherManagement.tsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  Send,
  Search,
  X,
  CheckSquare,
  Square,
} from "lucide-react";
import { voucherService } from "../../services/voucher.service";
import type { Voucher } from "../../types/voucher.type";
import type { CustomerAdminResponse } from "../../types/customer.type";
import { formatCurrency } from "../../utils/format";
import axios from "axios";

export default function VoucherManagement() {
  const navigate = useNavigate();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [keyword, setKeyword] = useState("");

  // States cho tính năng Assign (Gửi Voucher)
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedVoucherId, setSelectedVoucherId] = useState<number | null>(
    null,
  );
  const [isSendToAll, setIsSendToAll] = useState(true);
  const [customers, setCustomers] = useState<CustomerAdminResponse[]>([]);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<number[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);

  const fetchVouchers = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await voucherService.getAll();
      setVouchers(data);
    } catch (err) {
      console.error("Lỗi fetch voucher", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVouchers();
  }, [fetchVouchers]);

  // Xử lý Xóa (Khóa) Voucher
  const handleDelete = async (id: number) => {
    if (
      !window.confirm(
        "Bạn có chắc chắn muốn khóa voucher này? Khách hàng sẽ không thể dùng được nữa.",
      )
    )
      return;
    try {
      await voucherService.delete(id);
      fetchVouchers(); // Refresh list
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) alert("Lỗi: " + err.response?.data?.message);
    }
  };

  // Mở Modal Gửi Voucher
  const openAssignModal = async (voucherId: number) => {
    setSelectedVoucherId(voucherId);
    setIsAssignModalOpen(true);
    setIsSendToAll(true);
    setSelectedCustomerIds([]);

    // Tải sẵn danh sách khách hàng (Lấy tạm 100 khách đầu tiên để demo)
    try {
      const data = await voucherService.getCustomers({
        page: 0,
        size: 100,
        enabled: true,
      });
      setCustomers(data.content);
    } catch (err) {
      console.error("Lỗi tải khách hàng", err);
    }
  };

  // Toggle chọn khách hàng
  const toggleCustomerSelection = (id: number) => {
    setSelectedCustomerIds((prev) =>
      prev.includes(id)
        ? prev.filter((customerId) => customerId !== id)
        : [...prev, id],
    );
  };

  // Thực hiện gọi API Assign
  const handleAssignSubmit = async () => {
    if (!selectedVoucherId) return;
    if (!isSendToAll && selectedCustomerIds.length === 0) {
      return alert("Vui lòng chọn ít nhất 1 khách hàng!");
    }

    try {
      setIsAssigning(true);
      await voucherService.assign(selectedVoucherId, {
        sendToAll: isSendToAll,
        userIds: isSendToAll ? [] : selectedCustomerIds,
      });
      alert("Đã gửi Voucher thành công!");
      setIsAssignModalOpen(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) alert("Lỗi: " + err.response?.data?.message);
    } finally {
      setIsAssigning(false);
    }
  };

  // Lọc client-side đơn giản cho list voucher
  const filteredVouchers = vouchers.filter(
    (v) =>
      v.code.toLowerCase().includes(keyword.toLowerCase()) ||
      v.name.toLowerCase().includes(keyword.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">Vouchers</h1>
          <p className="text-vercel-muted text-sm mt-1">
            Quản lý mã giảm giá và chiến dịch khuyến mãi
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/vouchers/create")}
          className="flex items-center px-4 py-2 bg-vercel-text text-vercel-dark font-medium rounded-md hover:bg-vercel-text/90 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tạo Voucher
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-vercel-card border border-vercel-border rounded-lg p-4 flex gap-4 items-center justify-between">
        <div className="relative w-full md:w-1/3">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-vercel-muted" />
          </div>
          <input
            type="text"
            placeholder="Tìm mã hoặc tên voucher..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-vercel-card border border-vercel-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-6 py-4 font-medium">Mã Code</th>
                <th className="px-6 py-4 font-medium">Mức giảm</th>
                <th className="px-6 py-4 font-medium">Điều kiện</th>
                <th className="px-6 py-4 font-medium">Thời hạn</th>
                <th className="px-6 py-4 font-medium">Trạng thái</th>
                <th className="px-6 py-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vercel-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : filteredVouchers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Không có voucher nào.
                  </td>
                </tr>
              ) : (
                filteredVouchers.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-vercel-hover/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-vercel-text uppercase tracking-wider">
                        {item.code}
                      </div>
                      <div className="text-vercel-muted text-xs mt-1 truncate max-w-[200px]">
                        {item.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-vercel-text font-medium">
                      {item.discountType === "PERCENTAGE"
                        ? `${item.discountValue}%`
                        : formatCurrency(item.discountValue)}
                      {item.discountType === "PERCENTAGE" &&
                        item.maxDiscountAmount && (
                          <div className="text-xs text-vercel-muted font-normal">
                            Tối đa: {formatCurrency(item.maxDiscountAmount)}
                          </div>
                        )}
                    </td>
                    <td className="px-6 py-4 text-vercel-muted">
                      Đơn từ {formatCurrency(item.minOrderValue)}
                    </td>
                    <td className="px-6 py-4 text-xs text-vercel-muted">
                      <div>
                        Từ:{" "}
                        {new Date(item.startDate).toLocaleDateString("vi-VN")}
                      </div>
                      <div>
                        Đến:{" "}
                        {new Date(item.endDate).toLocaleDateString("vi-VN")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {item.active ? (
                        <span className="px-2 py-1 bg-green-500/10 text-green-400 rounded text-xs font-medium">
                          Đang hoạt động
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-500/10 text-red-400 rounded text-xs font-medium">
                          Đã khóa
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={() => openAssignModal(item.id)}
                          disabled={!item.active}
                          className="text-vercel-muted hover:text-green-400 transition-colors disabled:opacity-30"
                          title="Tặng khách hàng"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            navigate(`/admin/vouchers/edit/${item.id}`)
                          }
                          className="text-vercel-muted hover:text-blue-400 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={!item.active}
                          className="text-vercel-muted hover:text-red-400 transition-colors disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* MODAL ASSIGN VOUCHER */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-vercel-card border border-vercel-border rounded-xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-vercel-border">
              <h3 className="text-lg font-bold text-vercel-text">
                Tặng Voucher cho Khách Hàng
              </h3>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-vercel-muted hover:text-vercel-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex space-x-4 mb-4">
                <label className="flex items-center cursor-pointer text-vercel-text">
                  <input
                    type="radio"
                    checked={isSendToAll}
                    onChange={() => setIsSendToAll(true)}
                    className="mr-2 accent-vercel-text"
                  />
                  Gửi cho tất cả khách hàng
                </label>
                <label className="flex items-center cursor-pointer text-vercel-text">
                  <input
                    type="radio"
                    checked={!isSendToAll}
                    onChange={() => setIsSendToAll(false)}
                    className="mr-2 accent-vercel-text"
                  />
                  Chọn người nhận
                </label>
              </div>

              {!isSendToAll && (
                <div className="border border-vercel-border rounded-md bg-vercel-dark overflow-hidden">
                  <div className="max-h-60 overflow-y-auto p-2 space-y-1">
                    {customers.length === 0 ? (
                      <p className="text-vercel-muted text-sm p-2">
                        Không có khách hàng nào.
                      </p>
                    ) : (
                      customers.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => toggleCustomerSelection(c.id)}
                          className="flex items-center justify-between p-2 hover:bg-vercel-hover rounded cursor-pointer transition-colors"
                        >
                          <div>
                            <p className="text-sm text-vercel-text font-medium">
                              {c.fullName}
                            </p>
                            <p className="text-xs text-vercel-muted">
                              {c.email}
                            </p>
                          </div>
                          {selectedCustomerIds.includes(c.id) ? (
                            <CheckSquare className="w-5 h-5 text-vercel-text" />
                          ) : (
                            <Square className="w-5 h-5 text-vercel-muted" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-vercel-border flex justify-end space-x-3">
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="px-4 py-2 border border-vercel-border rounded-md text-vercel-text hover:bg-vercel-hover transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleAssignSubmit}
                disabled={isAssigning}
                className="flex items-center px-4 py-2 bg-vercel-text text-vercel-dark font-medium rounded-md hover:bg-vercel-text/90 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4 mr-2" />{" "}
                {isAssigning ? "Đang gửi..." : "Gửi ngay"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
