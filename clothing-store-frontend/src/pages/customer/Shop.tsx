// src/pages/customer/Shop.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, ChevronDown, X } from "lucide-react";
import { productService } from "../../services/product.service";
import { categoryService } from "../../services/category.service";
import ProductCard, {
  ProductCardSkeleton,
} from "../../components/customer/ProductCard";
import type { ProductResponse } from "../../types/product.type";
import type { Category } from "../../types/category.type";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Dữ liệu API
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // State tạm cho Price Input (để không gọi API liên tục khi đang gõ)
  const [minPriceInput, setMinPriceInput] = useState(
    searchParams.get("minPrice") || "",
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    searchParams.get("maxPrice") || "",
  );

  // Lấy Category 1 lần duy nhất khi load trang
  useEffect(() => {
    let isMounted = true;
    categoryService
      .getAll()
      .then((data) => {
        if (isMounted) setCategories(data);
      })
      .catch(console.error);
    return () => {
      isMounted = false;
    };
  }, []);

  // Gọi API lấy Product dựa trên URL Parameters
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        keyword: searchParams.get("keyword") || undefined,
        categoryId: searchParams.get("categoryId")
          ? Number(searchParams.get("categoryId"))
          : undefined,
        minPrice: searchParams.get("minPrice")
          ? Number(searchParams.get("minPrice"))
          : undefined,
        maxPrice: searchParams.get("maxPrice")
          ? Number(searchParams.get("maxPrice"))
          : undefined,
        isSale: searchParams.get("sale") === "true" ? true : undefined,
        sortBy: searchParams.get("sortBy") || "createdAt",
        sortDir: searchParams.get("sortDir") || "desc",
        size: 20, // Tải 20 sản phẩm trên 1 trang
      };

      const data = await productService.getAll(params);
      setProducts(data.content);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
    // Cuộn lên đầu trang khi thay đổi bộ lọc
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [fetchProducts]);

  // Hàm update URL Parameters
  const updateFilter = (key: string, value: string | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.delete("page"); // Reset về trang 1 khi đổi bộ lọc
    setSearchParams(newParams);
  };

  const handlePriceSubmit = () => {
    const newParams = new URLSearchParams(searchParams);
    if (minPriceInput) newParams.set("minPrice", minPriceInput);
    else newParams.delete("minPrice");

    if (maxPriceInput) newParams.set("maxPrice", maxPriceInput);
    else newParams.delete("maxPrice");

    setSearchParams(newParams);
  };

  // Logic Sort
  const currentSort = `${searchParams.get("sortBy") || "createdAt"}-${searchParams.get("sortDir") || "desc"}`;
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [by, dir] = e.target.value.split("-");
    const newParams = new URLSearchParams(searchParams);
    newParams.set("sortBy", by);
    newParams.set("sortDir", dir);
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
    setMinPriceInput("");
    setMaxPriceInput("");
  };

  return (
    <div className="py-6 border-t border-vercel-border/50">
      {/* --- HEADER BAR (Kết quả & Sort) --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-vercel-text">
            {searchParams.get("sale") === "true"
              ? "Khuyến mãi"
              : "Tất cả sản phẩm"}
          </h1>
          <p className="text-sm text-vercel-muted mt-1">
            Hiển thị {products.length} kết quả
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Nút bật Filter trên Mobile */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="md:hidden flex items-center justify-center flex-1 py-2.5 bg-vercel-card border border-vercel-border rounded-xl text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" /> Lọc
          </button>

          <div className="relative flex-1 md:w-56">
            <select
              value={currentSort}
              onChange={handleSortChange}
              className="w-full appearance-none bg-vercel-card border border-vercel-border text-vercel-text text-sm py-2.5 pl-4 pr-10 rounded-xl focus:outline-none focus:border-vercel-text cursor-pointer"
            >
              <option value="createdAt-desc">Mới nhất</option>
              <option value="soldQuantity-desc">Bán chạy nhất</option>
              <option value="basePrice-asc">Giá: Thấp đến Cao</option>
              <option value="basePrice-desc">Giá: Cao xuống Thấp</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-vercel-muted pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* --- LEFT: FILTER SIDEBAR --- */}
        <div
          className={`
          fixed md:sticky top-0 right-0 h-screen md:h-auto w-[80%] md:w-1/4 max-w-[300px] bg-vercel-dark md:bg-transparent border-l md:border-l-0 border-vercel-border z-50 md:z-0 p-6 md:p-0 overflow-y-auto custom-scrollbar transition-transform duration-300
          ${isMobileFilterOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"}
          top-[0px] md:top-[100px]
        `}
        >
          <div className="flex justify-between items-center md:hidden mb-6">
            <h2 className="font-bold text-lg text-vercel-text">Bộ Lọc</h2>
            <button onClick={() => setIsMobileFilterOpen(false)}>
              <X className="w-5 h-5 text-vercel-muted" />
            </button>
          </div>

          <div className="space-y-8">
            {/* 1. Category Filter */}
            <div>
              <h3 className="font-bold text-vercel-text mb-4 uppercase tracking-wider text-xs">
                Danh mục
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <button
                    onClick={() => updateFilter("categoryId", null)}
                    className={`text-sm hover:text-vercel-text transition-colors text-left w-full ${!searchParams.get("categoryId") ? "text-vercel-text font-bold" : "text-vercel-muted"}`}
                  >
                    Tất cả sản phẩm
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() =>
                        updateFilter("categoryId", cat.id.toString())
                      }
                      className={`text-sm hover:text-vercel-text transition-colors text-left w-full ${searchParams.get("categoryId") === cat.id.toString() ? "text-vercel-text font-bold" : "text-vercel-muted"}`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. Price Filter */}
            <div>
              <h3 className="font-bold text-vercel-text mb-4 uppercase tracking-wider text-xs">
                Khoảng giá (VNĐ)
              </h3>
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="number"
                  placeholder="Từ"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full bg-vercel-card border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text transition-colors"
                />
                <span className="text-vercel-muted">-</span>
                <input
                  type="number"
                  placeholder="Đến"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full bg-vercel-card border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text transition-colors"
                />
              </div>
              <button
                onClick={handlePriceSubmit}
                className="w-full py-2 bg-vercel-text text-vercel-dark rounded-lg text-sm font-bold hover:bg-white transition-colors"
              >
                Áp dụng
              </button>
            </div>

            {/* Reset Filter */}
            <button
              onClick={clearAllFilters}
              className="w-full py-2 border border-vercel-border text-vercel-muted rounded-lg text-sm hover:text-vercel-text hover:bg-vercel-card transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>

        {/* Overlay Mobile */}
        {isMobileFilterOpen && (
          <div
            onClick={() => setIsMobileFilterOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          ></div>
        )}

        {/* --- RIGHT: PRODUCT GRID --- */}
        <div className="w-full md:w-3/4">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {isLoading ? (
              // Trạng thái Loading Skeleton (Tránh trắng trang)
              Array(6)
                .fill(0)
                .map((_, i) => <ProductCardSkeleton key={i} />)
            ) : products.length > 0 ? (
              // Danh sách sản phẩm
              products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              // Trạng thái Empty
              <div className="col-span-full py-20 flex flex-col items-center text-center bg-vercel-card border border-vercel-border rounded-2xl">
                <div className="w-16 h-16 bg-vercel-dark border border-vercel-border rounded-full flex items-center justify-center mb-4">
                  <SlidersHorizontal className="w-6 h-6 text-vercel-muted opacity-50" />
                </div>
                <h3 className="text-lg font-bold text-vercel-text">
                  Không tìm thấy sản phẩm
                </h3>
                <p className="text-vercel-muted mt-2 max-w-sm">
                  Hãy thử thay đổi bộ lọc, khoảng giá hoặc xóa bớt tiêu chí để
                  xem thêm các sản phẩm khác.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-6 px-6 py-2 bg-vercel-text text-vercel-dark font-medium rounded-lg hover:bg-white transition-colors"
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
