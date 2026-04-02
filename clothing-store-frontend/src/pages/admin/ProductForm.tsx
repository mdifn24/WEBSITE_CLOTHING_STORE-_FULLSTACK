// src/pages/admin/ProductForm.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  UploadCloud,
  Save,
  Check,
} from "lucide-react";
import { productService } from "../../services/product.service";
import { categoryService } from "../../services/category.service";
import type { Category } from "../../types/category.type";
import type {
  ProductVariantRequest,
  ProductVariantResponse,
} from "../../types/product.type";
import axios from "axios";

export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // States: Dữ liệu hiện có (Dành cho chế độ Edit)
  const [existingImages, setExistingImages] = useState<
    { id: number; url: string; isAvatar: boolean }[]
  >([]);
  const [existingVariants, setExistingVariants] = useState<
    ProductVariantResponse[]
  >([]);

  // States: Thông tin cơ bản
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    basePrice: 0,
    categoryId: "" as number | "",
  });

  // States: Biến thể MỚI (Sẽ gửi lên khi Submit form)
  const [newVariants, setNewVariants] = useState<ProductVariantRequest[]>([]);

  // States: Files MỚI
  const [avatar, setAvatar] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);

  // Fetch dữ liệu khởi tạo
  useEffect(() => {
    const initData = async () => {
      try {
        const cats = await categoryService.getAll();
        setCategories(cats);

        if (isEdit && id) {
          setIsLoading(true);
          const product = await productService.getById(Number(id));
          setFormData({
            code: product.code,
            name: product.name,
            description: product.description || "",
            basePrice: product.basePrice,
            categoryId: product.category.id,
          });

          // Đổ dữ liệu biến thể cũ
          if (product.variants) {
            setExistingVariants(product.variants);
          }
          // Đổ dữ liệu ảnh cũ
          if (product.images) {
            setExistingImages(
              product.images.map((img) => ({
                id: img.id,
                url: img.imageUrl,
                isAvatar: img.isAvatar,
              })),
            );
          }
          setIsLoading(false);
        } else {
          // Nếu là Create, mặc định có 1 dòng biến thể mới (để price undefined)
          setNewVariants([{ color: "", size: "", stock: 0, price: undefined }]);
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu:", err);
        setIsLoading(false);
      }
    };
    initData();
  }, [id, isEdit]);

  // Handle thay đổi text input cơ bản
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // --- LOGIC BIẾN THỂ MỚI (Chưa lưu DB) ---
  const handleAddNewVariantRow = () => {
    setNewVariants([
      ...newVariants,
      { color: "", size: "", stock: 0, price: undefined },
    ]);
  };

  const handleRemoveNewVariantRow = (index: number) => {
    if (!isEdit && newVariants.length === 1)
      return alert("Phải có ít nhất 1 biến thể khi tạo mới!");
    setNewVariants(newVariants.filter((_, i) => i !== index));
  };

  const handleNewVariantChange = (
    index: number,
    field: keyof ProductVariantRequest,
    value: string | number | undefined,
  ) => {
    setNewVariants((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value,
      } as ProductVariantRequest;
      return updated;
    });
  };

  // --- LOGIC BIẾN THỂ CŨ (Đã có trong DB - Thao tác trực tiếp API) ---
  const handleExistingVariantChange = (
    index: number,
    field: keyof ProductVariantResponse,
    value: string | number,
  ) => {
    setExistingVariants((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value,
      } as ProductVariantResponse;
      return updated;
    });
  };

  const handleUpdateExistingVariant = async (
    variant: ProductVariantResponse,
  ) => {
    try {
      await productService.updateVariant(variant.id, {
        color: variant.color,
        size: variant.size,
        stock: Number(variant.stock),
        price: Number(variant.price),
      });
      alert("Đã cập nhật biến thể!");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi cập nhật: " + (err.response?.data?.message || "Hệ thống bận"),
        );
      }
    }
  };

  const handleDeleteExistingVariant = async (variantId: number) => {
    if (!window.confirm("Xoá biến thể này khỏi hệ thống?")) return;
    try {
      await productService.deleteVariant(variantId);
      setExistingVariants((prev) => prev.filter((v) => v.id !== variantId));
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert("Lỗi xoá: " + (err.response?.data?.message || "Hệ thống bận"));
      }
    }
  };

  // --- LOGIC ẢNH CŨ ---
  const handleDeleteExistingImage = async (imageId: number) => {
    if (!window.confirm("Bạn muốn xoá ảnh này vĩnh viễn?")) return;
    try {
      await productService.deleteImage(imageId);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi xoá ảnh: " + (err.response?.data?.message || "Hệ thống bận"),
        );
      }
    }
  };

  // --- SUBMIT FORM CHÍNH ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.categoryId) return alert("Vui lòng chọn danh mục!");
    if (!isEdit && !avatar) return alert("Vui lòng chọn ảnh đại diện!");

    try {
      setIsLoading(true);

      const payload = {
        ...formData,
        categoryId: Number(formData.categoryId),
        variants: newVariants.length > 0 ? newVariants : undefined,
      };

      if (isEdit) {
        await productService.update(
          Number(id),
          payload,
          avatar || undefined,
          images.length > 0 ? images : undefined,
        );
        alert("Cập nhật thông tin sản phẩm thành công!");
      } else {
        await productService.create(payload, avatar!, images);
        alert("Thêm sản phẩm thành công!");
      }
      navigate("/admin/products");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi: " + (err.response?.data?.message || "Kiểm tra lại dữ liệu."),
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && isEdit && !formData.name) {
    return (
      <div className="text-center text-vercel-muted p-10">
        Đang tải dữ liệu sản phẩm...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate("/admin/products")}
          className="p-2 bg-vercel-card border border-vercel-border rounded-md text-vercel-muted hover:text-vercel-text transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">
            {isEdit ? "Chi tiết & Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* CỘT TRÁI: THÔNG TIN & BIẾN THỂ */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-vercel-card border border-vercel-border rounded-lg p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-medium text-vercel-text border-b border-vercel-border pb-2">
              Thông tin cơ bản
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Mã sản phẩm *
                </label>
                <input
                  required
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  disabled={isEdit}
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Danh mục *
                </label>
                <select
                  required
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm text-vercel-muted mb-1">
                Tên sản phẩm *
              </label>
              <input
                required
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
              />
            </div>
            <div>
              <label className="block text-sm text-vercel-muted mb-1">
                Giá gốc mặc định (VNĐ) *
              </label>
              <input
                required
                type="number"
                min="0"
                name="basePrice"
                value={formData.basePrice}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text"
              />
              <p className="mt-1 text-xs text-vercel-muted">
                * Đây là giá mặc định. Nếu biến thể không có giá riêng, hệ thống
                sẽ tự dùng giá này.
              </p>
            </div>
            <div>
              <label className="block text-sm text-vercel-muted mb-1">
                Mô tả chi tiết
              </label>
              <textarea
                rows={4}
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text resize-none"
              />
            </div>
          </div>

          <div className="bg-vercel-card border border-vercel-border rounded-lg p-6 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-vercel-border pb-2">
              <h2 className="text-lg font-medium text-vercel-text">
                Quản lý Kho & Biến thể
              </h2>
            </div>

            {isEdit && existingVariants.length > 0 && (
              <div className="space-y-3 mb-6">
                <label className="block text-sm text-vercel-muted font-medium">
                  Biến thể hiện tại (Sửa trực tiếp):
                </label>
                {existingVariants.map((v, index) => (
                  <div
                    key={v.id}
                    className="flex flex-wrap md:flex-nowrap items-center gap-2 bg-vercel-dark/50 p-3 rounded-md border border-vercel-border"
                  >
                    <input
                      type="text"
                      value={v.color}
                      onChange={(e) =>
                        handleExistingVariantChange(
                          index,
                          "color",
                          e.target.value,
                        )
                      }
                      className="w-full md:w-1/4 px-2 py-1.5 bg-vercel-dark border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                    />
                    <input
                      type="text"
                      value={v.size}
                      onChange={(e) =>
                        handleExistingVariantChange(
                          index,
                          "size",
                          e.target.value,
                        )
                      }
                      className="w-full md:w-1/4 px-2 py-1.5 bg-vercel-dark border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                    />
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) =>
                        handleExistingVariantChange(
                          index,
                          "stock",
                          e.target.value,
                        )
                      }
                      className="w-full md:w-1/4 px-2 py-1.5 bg-vercel-dark border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                      title="Tồn kho"
                    />
                    <input
                      type="number"
                      value={v.price}
                      onChange={(e) =>
                        handleExistingVariantChange(
                          index,
                          "price",
                          e.target.value,
                        )
                      }
                      className="w-full md:w-1/4 px-2 py-1.5 bg-vercel-dark border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                      title="Giá bán"
                    />
                    <div className="flex space-x-1 w-full md:w-auto justify-end mt-2 md:mt-0">
                      <button
                        type="button"
                        onClick={() => handleUpdateExistingVariant(v)}
                        className="p-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded transition-colors"
                        title="Lưu thay đổi"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExistingVariant(v.id)}
                        className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded transition-colors"
                        title="Xoá"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm text-vercel-muted font-medium">
                  Thêm biến thể mới:
                </label>
                <button
                  type="button"
                  onClick={handleAddNewVariantRow}
                  className="text-sm flex items-center text-vercel-text bg-vercel-dark border border-vercel-border px-3 py-1.5 rounded hover:bg-vercel-hover transition-colors"
                >
                  <Plus className="w-4 h-4 mr-1" /> Thêm dòng
                </button>
              </div>

              {newVariants.map((v, index) => (
                <div
                  key={`new-${index}`}
                  className="flex flex-wrap md:flex-nowrap items-center gap-2 bg-vercel-dark p-3 rounded-md border border-vercel-border border-dashed relative pb-5"
                >
                  <input
                    required
                    type="text"
                    placeholder="Màu (VD: Đen)"
                    value={v.color}
                    onChange={(e) =>
                      handleNewVariantChange(index, "color", e.target.value)
                    }
                    className="w-full md:w-1/4 px-2 py-1.5 bg-transparent border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Size (VD: L)"
                    value={v.size}
                    onChange={(e) =>
                      handleNewVariantChange(index, "size", e.target.value)
                    }
                    className="w-full md:w-1/4 px-2 py-1.5 bg-transparent border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="Kho"
                    value={v.stock}
                    onChange={(e) =>
                      handleNewVariantChange(
                        index,
                        "stock",
                        Number(e.target.value),
                      )
                    }
                    className="w-full md:w-1/4 px-2 py-1.5 bg-transparent border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                  />

                  {/* GIÁ BIẾN THỂ - Cho phép null */}
                  <div className="w-full md:w-1/4 relative">
                    <input
                      type="number"
                      min="0"
                      placeholder="Giá riêng (Tuỳ chọn)"
                      value={v.price === undefined ? "" : v.price}
                      onChange={(e) =>
                        handleNewVariantChange(
                          index,
                          "price",
                          e.target.value ? Number(e.target.value) : undefined,
                        )
                      }
                      className="w-full px-2 py-1.5 bg-transparent border border-vercel-border rounded text-sm focus:border-vercel-text outline-none"
                    />
                    <span className="absolute -bottom-4 left-0 text-[10px] text-vercel-muted">
                      Trống = lấy giá gốc
                    </span>
                  </div>

                  <div className="w-full md:w-auto flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveNewVariantRow(index)}
                      className="p-1.5 text-vercel-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: QUẢN LÝ ẢNH & SUBMIT */}
        <div className="space-y-6">
          <div className="bg-vercel-card border border-vercel-border rounded-lg p-6 space-y-6 shadow-sm">
            <h2 className="text-lg font-medium text-vercel-text border-b border-vercel-border pb-2">
              Hình ảnh
            </h2>

            {isEdit && existingImages.length > 0 && (
              <div>
                <label className="block text-sm text-vercel-muted mb-2 font-medium">
                  Ảnh hiện tại trên Cloud
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {existingImages.map((img) => (
                    <div
                      key={img.id}
                      className="relative group rounded-md border border-vercel-border overflow-hidden bg-vercel-dark aspect-square"
                    >
                      <img
                        src={img.url}
                        alt="product"
                        className="w-full h-full object-cover"
                      />
                      {img.isAvatar && (
                        <span className="absolute top-2 left-2 bg-vercel-text text-vercel-dark text-xs font-bold px-2 py-0.5 rounded shadow">
                          Avatar
                        </span>
                      )}
                      {!img.isAvatar && (
                        <button
                          type="button"
                          onClick={() => handleDeleteExistingImage(img.id)}
                          className="absolute inset-0 bg-vercel-dark/80 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                        >
                          <Trash2 className="w-6 h-6 text-red-400 mb-1" />
                          <span className="text-xs text-red-400 font-medium">
                            Xoá ảnh này
                          </span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-sm text-vercel-muted mb-2 font-medium">
                  {isEdit ? "Đổi ảnh đại diện mới" : "Ảnh đại diện *"}
                </label>
                <div className="border-2 border-dashed border-vercel-border rounded-lg p-6 text-center hover:bg-vercel-hover transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatar(e.target.files?.[0] || null)}
                    className="hidden"
                    id="avatar-upload"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <UploadCloud className="w-8 h-8 text-vercel-muted mb-3" />
                    <span className="text-sm font-medium text-vercel-text">
                      {avatar ? avatar.name : "Click để tải ảnh lên"}
                    </span>
                    <span className="text-xs text-vercel-muted mt-1">
                      PNG, JPG tối đa 5MB
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm text-vercel-muted mb-2 font-medium">
                  {isEdit ? "Thêm ảnh phụ mới" : "Ảnh phụ (Nhiều ảnh)"}
                </label>
                <div className="border-2 border-dashed border-vercel-border rounded-lg p-6 text-center hover:bg-vercel-hover transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) =>
                      setImages(Array.from(e.target.files || []))
                    }
                    className="hidden"
                    id="images-upload"
                  />
                  <label
                    htmlFor="images-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <UploadCloud className="w-8 h-8 text-vercel-muted mb-3" />
                    <span className="text-sm font-medium text-vercel-text">
                      {images.length > 0
                        ? `Đã chọn ${images.length} file`
                        : "Click để chọn nhiều file"}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center py-3.5 px-4 rounded-lg shadow-md text-sm font-bold text-vercel-dark bg-vercel-text hover:bg-vercel-text/90 focus:outline-none disabled:opacity-50 transition-colors"
          >
            <Save className="w-5 h-5 mr-2" />
            {isLoading ? "Đang xử lý dữ liệu..." : "LƯU SẢN PHẨM"}
          </button>
        </div>
      </form>
    </div>
  );
}
