// src/pages/admin/CustomerManagement.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  ShieldAlert,
  ShieldCheck,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
} from "lucide-react";
import { customerService } from "../../services/customer.service";
import type {
  CustomerAdminResponse,
  CustomerDetail,
} from "../../types/customer.type";
import { formatCurrency } from "../../utils/format";
import axios from "axios";

export default function CustomerManagement() {
  const [customers, setCustomers] = useState<CustomerAdminResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // States lọc & phân trang
  const [keyword, setKeyword] = useState("");
  const [enabledFilter, setEnabledFilter] = useState<boolean | "">("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // States Modal Chi tiết
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerDetail | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await customerService.getAll({
        keyword: keyword || undefined,
        enabled: enabledFilter,
        page,
        size: 10,
        sortBy: "createdAt",
        sortDir: "desc",
      });
      setCustomers(data.content);
      setTotalPages(data.totalPages);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải khách hàng: " + err.response?.data?.message);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, enabledFilter, page]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchCustomers();
  };

  const handleToggleBlock = async (id: number, currentStatus: boolean) => {
    const action = currentStatus ? "KHÓA" : "MỞ KHÓA";
    if (!window.confirm(`Bạn có chắc chắn muốn ${action} khách hàng này?`))
      return;

    try {
      await customerService.toggleBlock(id);
      alert(`${action} thành công!`);
      fetchCustomers();

      // Cập nhật luôn trong modal nếu đang mở
      if (selectedCustomer && selectedCustomer.id === id) {
        setSelectedCustomer((prev) =>
          prev ? { ...prev, enabled: !prev.enabled } : null,
        );
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) alert("Lỗi: " + err.response?.data?.message);
    }
  };

  const openDetailModal = async (id: number) => {
    setIsDetailModalOpen(true);
    setIsDetailLoading(true);
    try {
      const data = await customerService.getById(id);
      setSelectedCustomer(data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải chi tiết: " + err.response?.data?.message);
      setIsDetailModalOpen(false);
    } finally {
      setIsDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">Customers</h1>
          <p className="text-vercel-muted text-sm mt-1">
            Quản lý và tra cứu thông tin khách hàng
          </p>
        </div>
      </div>

      {/* Toolbar Lọc */}
      <div className="bg-vercel-card border border-vercel-border rounded-lg p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearch} className="relative w-full md:w-1/3">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-vercel-muted" />
          </div>
          <input
            type="text"
            placeholder="Tìm tên, email, SĐT..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm"
          />
        </form>

        <select
          value={enabledFilter.toString()}
          onChange={(e) => {
            const val = e.target.value;
            setEnabledFilter(val === "" ? "" : val === "true");
            setPage(0);
          }}
          className="block w-full md:w-48 px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm appearance-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="true">Đang hoạt động</option>
          <option value="false">Bị khóa (Blocked)</option>
        </select>
      </div>

      {/* Table Danh sách */}
      <div className="bg-vercel-card border border-vercel-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-6 py-4 font-medium">Khách hàng</th>
                <th className="px-6 py-4 font-medium">Liên hệ</th>
                <th className="px-6 py-4 font-medium">Ngày tham gia</th>
                <th className="px-6 py-4 font-medium">Tổng chi tiêu</th>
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
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Không tìm thấy khách hàng.
                  </td>
                </tr>
              ) : (
                customers.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-vercel-hover/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center text-vercel-muted">
                          <UserIcon className="w-5 h-5" />
                        </div>
                        <div className="font-medium text-vercel-text">
                          {item.fullName || "Khách chưa cập nhật tên"}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-vercel-text">{item.email}</div>
                      <div className="text-xs text-vercel-muted mt-0.5">
                        {item.phone || "Chưa có SĐT"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-vercel-muted">
                      {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-4 font-medium text-green-400">
                      {formatCurrency(item.totalSpent || 0)}
                    </td>
                    <td className="px-6 py-4">
                      {item.enabled ? (
                        <span className="px-2.5 py-1 rounded border border-green-500/20 bg-green-500/10 text-green-400 text-xs font-medium flex items-center w-max">
                          <ShieldCheck className="w-3 h-3 mr-1" /> Active
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded border border-red-500/20 bg-red-500/10 text-red-400 text-xs font-medium flex items-center w-max">
                          <ShieldAlert className="w-3 h-3 mr-1" /> Blocked
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={() => openDetailModal(item.id)}
                          className="text-vercel-muted hover:text-blue-400 transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() =>
                            handleToggleBlock(item.id, item.enabled)
                          }
                          className={`transition-colors ${item.enabled ? "text-vercel-muted hover:text-red-400" : "text-red-400 hover:text-green-400"}`}
                          title={item.enabled ? "Khóa tài khoản" : "Mở khóa"}
                        >
                          {item.enabled ? (
                            <ShieldAlert className="w-5 h-5" />
                          ) : (
                            <ShieldCheck className="w-5 h-5" />
                          )}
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

      {/* Phân trang */}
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

      {/* Modal Chi Tiết Khách Hàng */}
      {isDetailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-vercel-card border border-vercel-border rounded-xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-vercel-border">
              <h3 className="text-lg font-bold text-vercel-text flex items-center">
                <UserIcon className="w-5 h-5 mr-2 text-vercel-muted" />
                Hồ sơ Khách hàng
              </h3>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-vercel-muted hover:text-vercel-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {isDetailLoading || !selectedCustomer ? (
                <div className="text-center text-vercel-muted py-10">
                  Đang tải dữ liệu...
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Avatar & Name */}
                  <div className="flex items-center space-x-4 pb-6 border-b border-vercel-border border-dashed">
                    <div className="w-16 h-16 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center text-xl font-bold text-vercel-text">
                      {selectedCustomer.fullName
                        ? selectedCustomer.fullName.charAt(0).toUpperCase()
                        : "U"}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-vercel-text">
                        {selectedCustomer.fullName || "Khách chưa cập nhật tên"}
                      </h4>
                      <p className="text-vercel-muted text-sm mt-1">
                        ID Hệ thống: #{selectedCustomer.id}
                      </p>
                    </div>
                    <div className="ml-auto">
                      {selectedCustomer.enabled ? (
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-sm font-medium">
                          Đang hoạt động
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full text-sm font-medium">
                          Bị khóa
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-vercel-muted uppercase tracking-wider mb-1">
                          Email liên hệ
                        </p>
                        <p className="text-vercel-text font-medium">
                          {selectedCustomer.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-vercel-muted uppercase tracking-wider mb-1">
                          Số điện thoại
                        </p>
                        <p className="text-vercel-text font-medium">
                          {selectedCustomer.phone || "Chưa cập nhật"}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-vercel-muted uppercase tracking-wider mb-1">
                          Ngày đăng ký
                        </p>
                        <p className="text-vercel-text font-medium">
                          {new Date(selectedCustomer.createdAt).toLocaleString(
                            "vi-VN",
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-vercel-muted uppercase tracking-wider mb-1">
                          Lần cập nhật cuối
                        </p>
                        <p className="text-vercel-text font-medium">
                          {new Date(selectedCustomer.updatedAt).toLocaleString(
                            "vi-VN",
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-6 border-t border-vercel-border flex justify-end space-x-3">
                    <button
                      onClick={() =>
                        handleToggleBlock(
                          selectedCustomer.id,
                          selectedCustomer.enabled,
                        )
                      }
                      className={`px-4 py-2 rounded-md font-medium text-sm transition-colors border ${selectedCustomer.enabled ? "border-red-500/50 text-red-400 hover:bg-red-500/10" : "border-green-500/50 text-green-400 hover:bg-green-500/10"}`}
                    >
                      {selectedCustomer.enabled
                        ? "Khóa tài khoản này"
                        : "Mở khóa tài khoản"}
                    </button>
                    <button
                      onClick={() => setIsDetailModalOpen(false)}
                      className="px-4 py-2 bg-vercel-text text-vercel-dark rounded-md font-medium text-sm hover:bg-vercel-text/90 transition-colors"
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
