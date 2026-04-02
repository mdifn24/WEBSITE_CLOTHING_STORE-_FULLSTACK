// src/pages/customer/account/Addresses.tsx
import React, { useState, useEffect } from "react";
import { MapPin, Plus, Edit2, Trash2, X } from "lucide-react";
import { profileService } from "../../../services/profile.service";
import type { Address, AddressRequest } from "../../../types/profile.type";

export default function Addresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AddressRequest>({
    receiverName: "",
    phone: "",
    fullAddress: "",
    isDefault: false,
  });

  const fetchAddresses = async () => {
    try {
      const data = await profileService.getAddresses();
      setAddresses(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const openModal = (address?: Address) => {
    if (address) {
      setEditingId(address.id);
      setFormData({
        receiverName: address.receiverName,
        phone: address.phone,
        fullAddress: address.fullAddress,
        isDefault: address.default || address.isDefault,
      });
    } else {
      setEditingId(null);
      setFormData({
        receiverName: "",
        phone: "",
        fullAddress: "",
        isDefault: false,
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await profileService.updateAddress(editingId, formData);
      } else {
        await profileService.addAddress(formData);
      }
      setIsModalOpen(false);
      fetchAddresses();
    } catch {
      alert("Đã xảy ra lỗi khi lưu địa chỉ.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa địa chỉ này?")) return;
    try {
      await profileService.deleteAddress(id);
      fetchAddresses();
    } catch {
      alert("Không thể xóa địa chỉ lúc này.");
    }
  };

  if (isLoading)
    return <div className="text-vercel-muted">Đang tải sổ địa chỉ...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6 border-b border-vercel-border pb-4">
        <div>
          <h2 className="text-xl font-bold text-vercel-text">
            Địa chỉ của tôi
          </h2>
          <p className="text-sm text-vercel-muted mt-1">
            Quản lý thông tin giao hàng
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center px-4 py-2 bg-vercel-text text-vercel-dark text-sm font-medium rounded-lg hover:bg-white transition-colors"
        >
          <Plus className="w-4 h-4 mr-1" /> Thêm địa chỉ mới
        </button>
      </div>

      <div className="space-y-4">
        {addresses.length === 0 ? (
          <div className="text-center py-10 text-vercel-muted">
            Bạn chưa lưu địa chỉ nào.
          </div>
        ) : (
          addresses.map((addr) => (
            <div
              key={addr.id}
              className="p-4 border border-vercel-border rounded-xl bg-vercel-dark flex justify-between items-start"
            >
              <div>
                <div className="flex items-center mb-2">
                  <span className="font-bold text-vercel-text border-r border-vercel-border pr-3 mr-3">
                    {addr.receiverName}
                  </span>
                  <span className="text-vercel-muted text-sm">
                    {addr.phone}
                  </span>
                </div>
                <p className="text-vercel-muted text-sm flex items-center mt-2">
                  <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />{" "}
                  {addr.fullAddress}
                </p>
                {(addr.default || addr.isDefault) && (
                  <span className="inline-block mt-3 px-2 py-1 bg-green-500/10 text-green-400 text-[10px] font-bold uppercase rounded border border-green-500/20">
                    Mặc định
                  </span>
                )}
              </div>
              <div className="flex space-x-3 text-sm">
                <button
                  onClick={() => openModal(addr)}
                  className="text-blue-400 hover:text-blue-300 flex items-center"
                >
                  <Edit2 className="w-4 h-4 mr-1" /> Sửa
                </button>
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="text-red-400 hover:text-red-300 flex items-center"
                >
                  <Trash2 className="w-4 h-4 mr-1" /> Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-vercel-card border border-vercel-border w-full max-w-md rounded-2xl shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-vercel-text">
                {editingId ? "Sửa địa chỉ" : "Thêm địa chỉ mới"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-vercel-muted hover:text-vercel-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Họ và tên"
                  required
                  value={formData.receiverName}
                  onChange={(e) =>
                    setFormData({ ...formData, receiverName: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text text-sm"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Số điện thoại"
                  required
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text text-sm"
                />
              </div>
              <div>
                <textarea
                  placeholder="Địa chỉ cụ thể"
                  required
                  value={formData.fullAddress}
                  onChange={(e) =>
                    setFormData({ ...formData, fullAddress: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text text-sm min-h-[100px]"
                ></textarea>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) =>
                    setFormData({ ...formData, isDefault: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-vercel-border bg-vercel-dark"
                />
                <label
                  htmlFor="isDefault"
                  className="ml-2 text-sm text-vercel-muted cursor-pointer"
                >
                  Đặt làm địa chỉ mặc định
                </label>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text hover:bg-vercel-hover transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-vercel-text text-vercel-dark font-medium rounded-lg hover:bg-white transition-colors"
                >
                  Lưu lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
