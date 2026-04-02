// src/pages/admin/Category.tsx
import React, { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, X, AlertCircle } from "lucide-react";
import axios from "axios"; // Thêm import axios
import { categoryService } from "../../services/category.service";
import type { Category, CategoryRequest } from "../../types/category.type";

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CategoryRequest>({
    name: "",
    description: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Không thể tải danh sách danh mục.",
        );
      } else {
        setError("Có lỗi hệ thống xảy ra.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({ name: "", description: "" });
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      description: category.description || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) return;
    try {
      await categoryService.delete(id);
      setCategories(categories.filter((c) => c.id !== id));
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi khi xóa: " +
            (err.response?.data?.message || "Không thể xóa danh mục này."),
        );
      } else {
        alert("Lỗi hệ thống khi xóa danh mục.");
      }
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setIsSaving(true);
      if (editingId) {
        const updated = await categoryService.update(editingId, formData);
        setCategories(
          categories.map((c) => (c.id === editingId ? updated : c)),
        );
      } else {
        const created = await categoryService.create(formData);
        setCategories([...categories, created]);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi khi lưu: " +
            (err.response?.data?.message || "Vui lòng kiểm tra lại dữ liệu."),
        );
      } else {
        alert("Lỗi hệ thống khi lưu danh mục.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">Categories</h1>
          <p className="text-vercel-muted text-sm mt-1">
            Quản lý phân loại sản phẩm
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center px-4 py-2 bg-vercel-text text-vercel-dark font-medium rounded-md hover:bg-vercel-text/90 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm danh mục
        </button>
      </div>

      {error && (
        <div className="flex items-center text-red-500 bg-red-500/10 border border-red-500/20 p-4 rounded-md">
          <AlertCircle className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      <div className="bg-vercel-card border border-vercel-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-6 py-4 font-medium w-16">ID</th>
                <th className="px-6 py-4 font-medium w-1/4">Tên danh mục</th>
                <th className="px-6 py-4 font-medium">Mô tả</th>
                <th className="px-6 py-4 font-medium text-right w-32">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vercel-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Chưa có danh mục nào.
                  </td>
                </tr>
              ) : (
                categories.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-vercel-hover/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-vercel-muted">{item.id}</td>
                    <td className="px-6 py-4 font-medium text-vercel-text">
                      {item.name}
                    </td>
                    <td className="px-6 py-4 text-vercel-muted truncate max-w-xs">
                      {item.description}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-vercel-muted hover:text-blue-400 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-vercel-muted hover:text-red-400 transition-colors"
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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-vercel-card border border-vercel-border rounded-xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-vercel-border">
              <h3 className="text-lg font-semibold text-vercel-text">
                {editingId ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-vercel-muted hover:text-vercel-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-vercel-muted mb-1">
                  Tên danh mục *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                  placeholder="VD: Áo thun nam"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-vercel-muted mb-1">
                  Mô tả
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text resize-none"
                  placeholder="Nhập mô tả..."
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-vercel-border rounded-md text-vercel-text hover:bg-vercel-hover transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-vercel-text text-vercel-dark font-medium rounded-md hover:bg-vercel-text/90 disabled:opacity-50 transition-colors"
                >
                  {isSaving ? "Đang lưu..." : "Lưu danh mục"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
