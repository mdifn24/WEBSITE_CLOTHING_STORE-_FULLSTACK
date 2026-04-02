// src/pages/admin/Product.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Tag,
  X,
} from "lucide-react";
import axios from "axios";
import { productService } from "../../services/product.service";
import { categoryService } from "../../services/category.service";
import type { ProductResponse } from "../../types/product.type";
import type { Category } from "../../types/category.type";
import { formatCurrency } from "../../utils/format";
import { useNavigate } from "react-router-dom";

export default function ProductManagement() {
  // States dữ liệu
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // States cho Filter & Pagination
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  // States form bộ lọc
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [sortOption, setSortOption] = useState("createdAt_desc");

  // STATES TÍNH NĂNG KHUYẾN MÃI (BULK DISCOUNT)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [discountForm, setDiscountForm] = useState({
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED_AMOUNT",
    discountValue: 0,
    startDate: "",
    endDate: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getAll();
        setCategories(data);
      } catch (err) {
        console.error("Lỗi khi tải danh mục:", err);
      }
    };
    fetchCategories();
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const [sortBy, sortDir] = sortOption.split("_");
      const data = await productService.getAllForAdmin({
        keyword: keyword || undefined,
        // ĐẢM BẢO DÒNG NÀY PHẢI CHECK KỸ STRING RỖNG
        categoryId:
          selectedCategory !== "" ? Number(selectedCategory) : undefined,
        page,
        size,
        sortBy,
        sortDir,
      });
      setProducts(data.content);
      setTotalPages(data.totalPages);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Không thể tải danh sách sản phẩm.",
        );
      } else {
        setError("Lỗi hệ thống.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [keyword, selectedCategory, page, size, sortOption]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchProducts();
  };

  const calculateTotalStock = (product: ProductResponse) => {
    if (!product.variants || product.variants.length === 0) return 0;
    return product.variants.reduce(
      (total, variant) => total + variant.stock,
      0,
    );
  };

  const getAvatarUrl = (product: ProductResponse) => {
    if (!product.images || product.images.length === 0) return null;
    const avatar = product.images.find((img) => img.isAvatar);
    return avatar ? avatar.imageUrl : product.images[0].imageUrl;
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      await productService.delete(id);
      fetchProducts();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi khi xóa: " + (err.response?.data?.message || "Không thể xóa."),
        );
      }
    }
  };

  // --- LOGIC CHO CHECKBOX VÀ KHUYẾN MÃI ---
  const handleSelectProduct = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(new Set(products.map((p) => p.id)));
    else setSelectedIds(new Set());
  };

  const handleApplyDiscount = async () => {
    if (selectedIds.size === 0) return alert("Vui lòng chọn sản phẩm!");
    if (
      !discountForm.startDate ||
      !discountForm.endDate ||
      discountForm.discountValue <= 0
    ) {
      return alert("Vui lòng nhập đầy đủ thông tin khuyến mãi hợp lệ!");
    }

    try {
      await productService.applyDiscount({
        productIds: Array.from(selectedIds),
        discountType: discountForm.discountType,
        discountValue: discountForm.discountValue,
        startDate: discountForm.startDate,
        endDate: discountForm.endDate,
      });
      alert("Áp dụng giảm giá thành công!");
      setShowDiscountModal(false);
      setSelectedIds(new Set());
      fetchProducts();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(
          "Lỗi khi áp dụng: " + (err.response?.data?.message || "Thất bại"),
        );
      }
    }
  };

  const handleRemoveDiscount = async () => {
    if (selectedIds.size === 0) return;
    if (
      !window.confirm(
        "Bạn muốn gỡ bỏ tất cả khuyến mãi của các sản phẩm đã chọn?",
      )
    )
      return;
    try {
      await productService.removeDiscount(Array.from(selectedIds));
      alert("Đã gỡ giảm giá thành công!");
      setShowDiscountModal(false);
      setSelectedIds(new Set());
      fetchProducts();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert("Lỗi khi gỡ: " + (err.response?.data?.message || "Thất bại"));
      }
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">Products</h1>
          <p className="text-vercel-muted text-sm mt-1">
            Quản lý kho hàng và khuyến mãi
          </p>
        </div>
        <div className="flex space-x-3">
          {selectedIds.size > 0 && (
            <button
              onClick={() => setShowDiscountModal(true)}
              className="flex items-center px-4 py-2 bg-orange-500 text-white font-medium rounded-md hover:bg-orange-600 transition-colors shadow-sm"
            >
              <Tag className="w-4 h-4 mr-2" />
              Khuyến mãi ({selectedIds.size})
            </button>
          )}
          <button
            onClick={() => navigate("/admin/products/create")}
            className="flex items-center px-4 py-2 bg-vercel-text text-vercel-dark font-medium rounded-md hover:bg-vercel-text/90 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Thêm sản phẩm
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center text-red-500 bg-red-500/10 border border-red-500/20 p-4 rounded-md">
          <AlertCircle className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      {/* Toolbar: Search & Filters */}
      <div className="bg-vercel-card border border-vercel-border rounded-lg p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="relative w-full md:w-1/3"
        >
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-vercel-muted" />
          </div>
          <input
            type="text"
            placeholder="Tìm theo mã hoặc tên..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm"
          />
        </form>

        <div className="flex w-full md:w-auto gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(0);
            }}
            className="block w-full md:w-48 px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm appearance-none"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value);
              setPage(0);
            }}
            className="block w-full md:w-48 px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm appearance-none"
          >
            <option value="createdAt_desc">Mới nhất</option>
            <option value="createdAt_asc">Cũ nhất</option>
            <option value="basePrice_asc">Giá tăng dần</option>
            <option value="basePrice_desc">Giá giảm dần</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-vercel-card border border-vercel-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-4 py-4 w-12 text-center">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={
                      products.length > 0 &&
                      selectedIds.size === products.length
                    }
                    className="rounded border-vercel-border bg-vercel-dark w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="px-2 py-4 font-medium w-2/5">Sản phẩm</th>
                <th className="px-6 py-4 font-medium">Danh mục</th>
                <th className="px-6 py-4 font-medium">Giá bán (Gốc - Sale)</th>
                <th className="px-6 py-4 font-medium">Kho (Biến thể)</th>
                <th className="px-6 py-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vercel-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-vercel-muted"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-vercel-muted"
                  >
                    Không tìm thấy sản phẩm nào.
                  </td>
                </tr>
              ) : (
                products.map((item) => {
                  const avatarUrl = getAvatarUrl(item);
                  const totalStock = calculateTotalStock(item);
                  const variantCount = item.variants?.length || 0;

                  // Tính giá hiển thị dựa trên chiết khấu
                  const hasDiscount = item.discountType && item.discountValue;
                  let finalPrice = item.basePrice;
                  if (hasDiscount) {
                    if (item.discountType === "FIXED_AMOUNT") {
                      finalPrice = Math.max(
                        0,
                        item.basePrice - item.discountValue!,
                      );
                    } else {
                      finalPrice = Math.max(
                        0,
                        item.basePrice -
                          (item.basePrice * item.discountValue!) / 100,
                      );
                    }
                  }

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-vercel-hover/50 transition-colors"
                    >
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(item.id)}
                          onChange={() => handleSelectProduct(item.id)}
                          className="rounded border-vercel-border bg-vercel-dark w-4 h-4 cursor-pointer"
                        />
                      </td>
                      <td className="px-2 py-4">
                        <div className="flex items-center">
                          <div className="h-12 w-12 flex-shrink-0 rounded bg-vercel-dark border border-vercel-border overflow-hidden flex items-center justify-center">
                            {avatarUrl ? (
                              <img
                                src={avatarUrl}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="h-6 w-6 text-vercel-muted" />
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="font-medium text-vercel-text line-clamp-1">
                              {item.name}
                            </div>
                            <div className="text-vercel-muted text-xs mt-0.5">
                              Mã: {item.code}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-vercel-muted">
                        {item.category?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4">
                        {hasDiscount ? (
                          <div>
                            <span className="text-orange-500 font-bold mr-2">
                              {formatCurrency(finalPrice)}
                            </span>
                            <span className="line-through text-vercel-muted text-xs">
                              {formatCurrency(item.basePrice)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-vercel-text font-medium">
                            {formatCurrency(item.basePrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-vercel-text">{totalStock} cái</div>
                        <div className="text-vercel-muted text-xs mt-0.5">
                          {variantCount} loại
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-3">
                          <button
                            onClick={() =>
                              navigate(`/admin/products/edit/${item.id}`)
                            }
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between bg-vercel-card px-4 py-3 border border-vercel-border rounded-lg">
          <div className="text-sm text-vercel-muted">
            Trang {page + 1} / {totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 border border-vercel-border rounded-md text-vercel-muted hover:text-vercel-text hover:bg-vercel-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-3 py-1.5 border border-vercel-border rounded-md text-vercel-muted hover:text-vercel-text hover:bg-vercel-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MODAL GIẢM GIÁ */}
      {showDiscountModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-vercel-card border border-vercel-border rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-vercel-border flex justify-between items-center">
              <h3 className="text-lg font-bold text-vercel-text">
                Áp dụng Khuyến Mãi
              </h3>
              <button
                onClick={() => setShowDiscountModal(false)}
                className="text-vercel-muted hover:text-vercel-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Loại giảm giá
                </label>
                <select
                  value={discountForm.discountType}
                  onChange={(e) =>
                    setDiscountForm({
                      ...discountForm,
                      discountType: e.target.value as
                        | "PERCENTAGE"
                        | "FIXED_AMOUNT",
                    })
                  }
                  className="w-full px-3 py-2 bg-vercel-dark border border-vercel-border rounded text-vercel-text outline-none focus:border-vercel-text"
                >
                  <option value="PERCENTAGE">Theo Phần Trăm (%)</option>
                  <option value="FIXED_AMOUNT">Theo Số Tiền (VNĐ)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-vercel-muted mb-1">
                  Mức giảm{" "}
                  {discountForm.discountType === "PERCENTAGE" ? "(%)" : "(VNĐ)"}
                </label>
                <input
                  type="number"
                  min="0"
                  value={discountForm.discountValue}
                  onChange={(e) =>
                    setDiscountForm({
                      ...discountForm,
                      discountValue: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 bg-vercel-dark border border-vercel-border rounded text-vercel-text outline-none focus:border-vercel-text"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-vercel-muted mb-1">
                    Bắt đầu
                  </label>
                  <input
                    type="datetime-local"
                    value={discountForm.startDate}
                    onChange={(e) =>
                      setDiscountForm({
                        ...discountForm,
                        startDate: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-vercel-dark border border-vercel-border rounded text-vercel-text text-sm outline-none focus:border-vercel-text"
                  />
                </div>
                <div>
                  <label className="block text-sm text-vercel-muted mb-1">
                    Kết thúc
                  </label>
                  <input
                    type="datetime-local"
                    value={discountForm.endDate}
                    onChange={(e) =>
                      setDiscountForm({
                        ...discountForm,
                        endDate: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-vercel-dark border border-vercel-border rounded text-vercel-text text-sm outline-none focus:border-vercel-text"
                  />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-vercel-border bg-vercel-dark/30 flex justify-between">
              <button
                onClick={handleRemoveDiscount}
                className="px-4 py-2 text-red-400 hover:bg-red-400/10 rounded font-medium text-sm transition-colors border border-transparent hover:border-red-400/20"
              >
                Gỡ khuyến mãi
              </button>
              <div className="space-x-2">
                <button
                  onClick={() => setShowDiscountModal(false)}
                  className="px-4 py-2 text-vercel-muted hover:text-vercel-text text-sm transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleApplyDiscount}
                  className="px-4 py-2 bg-vercel-text text-vercel-dark font-medium rounded text-sm hover:bg-vercel-text/90 transition-colors"
                >
                  Lưu & Áp dụng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
