// src/components/customer/Header.tsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { productService } from "../../services/product.service";
import type { ProductResponse } from "../../types/product.type";

export default function Header() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // --- SEARCH STATES ---
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ProductResponse[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Hiệu ứng Sticky Header khi cuộn trang
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Click outside để đóng Search
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Đóng Search nhanh bằng phím ESC (UX bổ sung)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen]);

  // --- LOGIC: DEBOUNCE TÌM KIẾM REALTIME ---
  useEffect(() => {
    // Nếu query rỗng thì thoát ngay, không thực hiện update state nào ở đây
    if (!searchQuery.trim()) return;

    // Đợi 500ms sau khi user ngừng gõ mới gọi API
    const delayDebounceFn = setTimeout(() => {
      productService
        .getAll({ keyword: searchQuery.trim(), size: 5 }) // Lấy 5 kết quả gợi ý
        .then((res) => {
          setSearchResults(res.content);
        })
        .catch(console.error)
        .finally(() => {
          // Chỉ update state false khi call API xong
          setIsSearching(false);
        });
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Handle Submit khi nhấn Enter
  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim()) {
        navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
        setIsSearchOpen(false);
        setSearchQuery("");
        setSearchResults([]);
        setIsSearching(false);
      }
    },
    [searchQuery, navigate],
  );

  // Handle bật/tắt Popup Search
  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    } else {
      setSearchQuery("");
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isSearchOpen
          ? "bg-vercel-dark/95 backdrop-blur-md border-b border-vercel-border shadow-sm py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center relative">
          {/* LEFT: Logo */}
          <Link to="/" className="flex items-center group">
            <span className="font-black text-2xl text-vercel-text tracking-widest">
              TRILUX
            </span>
          </Link>

          {/* CENTER: Navigation (Desktop) */}
          <nav className="hidden md:flex space-x-8 items-center">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `text-sm font-bold transition-colors ${isActive ? "text-vercel-text" : "text-vercel-muted hover:text-vercel-text"}`
              }
            >
              Trang chủ
            </NavLink>

            {/* Dropdown Sản phẩm */}
            <div className="relative group">
              <NavLink
                to="/products"
                className={({ isActive }) =>
                  `text-sm font-bold transition-colors py-4 ${isActive ? "text-vercel-text" : "text-vercel-muted hover:text-vercel-text"}`
                }
              >
                Sản phẩm
              </NavLink>
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-48 bg-vercel-card border border-vercel-border rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden transform translate-y-2 group-hover:translate-y-0">
                <Link
                  to="/products?categoryId=14"
                  className="block px-4 py-3 text-sm font-medium text-vercel-muted hover:bg-vercel-hover hover:text-vercel-text transition-colors"
                >
                  Áo thời trang
                </Link>
                <Link
                  to="/products?categoryId=15"
                  className="block px-4 py-3 text-sm font-medium text-vercel-muted hover:bg-vercel-hover hover:text-vercel-text transition-colors border-t border-vercel-border/50"
                >
                  Quần phá cách
                </Link>
                <Link
                  to="/products?categoryId=16"
                  className="block px-4 py-3 text-sm font-medium text-vercel-muted hover:bg-vercel-hover hover:text-vercel-text transition-colors border-t border-vercel-border/50"
                >
                  Giày Sneaker
                </Link>
                <Link
                  to="/products?categoryId=17"
                  className="block px-4 py-3 text-sm font-medium text-vercel-muted hover:bg-vercel-hover hover:text-vercel-text transition-colors border-t border-vercel-border/50"
                >
                  Phụ kiện & Túi
                </Link>
              </div>
            </div>

            <NavLink
              to="/products?sale=true"
              className="text-sm font-bold text-red-500 hover:text-red-400 transition-colors flex items-center"
            >
              Sale Off{" "}
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-sm font-bold transition-colors ${isActive ? "text-vercel-text" : "text-vercel-muted hover:text-vercel-text"}`
              }
            >
              About us
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `text-sm font-bold transition-colors ${isActive ? "text-vercel-text" : "text-vercel-muted hover:text-vercel-text"}`
              }
            >
              Liên hệ
            </NavLink>
          </nav>

          {/* RIGHT: Actions */}
          <div className="flex items-center space-x-5">
            {/* --- SEARCH COMPONENT --- */}
            <div className="relative" ref={searchRef}>
              <button
                onClick={toggleSearch}
                className={`transition-colors p-1 rounded-full ${isSearchOpen ? "text-vercel-text bg-vercel-hover" : "text-vercel-muted hover:text-vercel-text"}`}
              >
                {isSearchOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
              </button>

              {/* Popup Search Dropdown */}
              <div
                className={`absolute right-0 top-full mt-4 w-[350px] md:w-[450px] bg-vercel-card border border-vercel-border rounded-2xl shadow-2xl transition-all duration-300 origin-top-right overflow-hidden ${
                  isSearchOpen
                    ? "scale-100 opacity-100 visible"
                    : "scale-95 opacity-0 invisible pointer-events-none"
                }`}
              >
                {/* Thanh Input */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="relative border-b border-vercel-border"
                >
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vercel-muted" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchQuery(val);
                      // FIX LỖI: Update state liên quan đến loading và result ngay tại đây
                      if (!val.trim()) {
                        setSearchResults([]);
                        setIsSearching(false);
                      } else {
                        setIsSearching(true);
                      }
                    }}
                    placeholder="Tìm kiếm sản phẩm, mã SP..."
                    className="w-full bg-transparent text-vercel-text text-sm py-4 pl-12 pr-12 focus:outline-none placeholder:text-vercel-muted/50"
                  />
                  {isSearching && (
                    <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-vercel-text animate-spin" />
                  )}
                  {searchQuery && !isSearching && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchResults([]);
                        setIsSearching(false);
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-vercel-muted hover:text-vercel-text"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </form>

                {/* Khu vực Gợi ý (Suggestions) */}
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                  {searchQuery.trim() === "" ? (
                    <div className="p-6 text-center text-sm text-vercel-muted italic">
                      Gõ từ khóa để bắt đầu tìm kiếm...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="py-2">
                      <p className="px-4 py-2 text-xs font-bold text-vercel-muted uppercase tracking-wider">
                        Gợi ý sản phẩm
                      </p>
                      {searchResults.map((product) => {
                        const avatar =
                          product.images?.find((img) => img.isAvatar)
                            ?.imageUrl ||
                          product.images?.[0]?.imageUrl ||
                          "https://placehold.co/100x120";

                        // FIX: Logic tính giá khuyến mãi chuẩn xác thay vì gọi trường discountedPrice
                        let finalPrice = product.basePrice;
                        if (product.discountType && product.discountValue) {
                          if (product.discountType === "FIXED_AMOUNT") {
                            finalPrice = Math.max(
                              0,
                              product.basePrice - product.discountValue,
                            );
                          } else {
                            finalPrice = Math.max(
                              0,
                              product.basePrice -
                                (product.basePrice * product.discountValue) /
                                  100,
                            );
                          }
                        }

                        return (
                          <Link
                            key={product.id}
                            to={`/products/${product.id}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="flex items-center gap-4 px-4 py-3 hover:bg-vercel-hover transition-colors group"
                          >
                            <div className="w-12 h-16 bg-vercel-dark rounded-md overflow-hidden flex-shrink-0 border border-vercel-border relative">
                              <img
                                src={avatar}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                              />
                            </div>
                            <div className="flex-1 overflow-hidden">
                              <h4 className="text-sm font-medium text-vercel-text truncate group-hover:text-blue-400 transition-colors">
                                {product.name}
                              </h4>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-xs text-vercel-text font-bold">
                                  {finalPrice.toLocaleString("vi-VN")} ₫
                                </p>
                                {finalPrice < product.basePrice && (
                                  <p className="text-[10px] text-vercel-muted line-through">
                                    {product.basePrice.toLocaleString("vi-VN")}{" "}
                                    ₫
                                  </p>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                      <div className="p-4 border-t border-vercel-border">
                        <button
                          onClick={handleSearchSubmit}
                          className="w-full py-2.5 bg-vercel-text text-vercel-dark text-sm font-bold rounded-xl hover:bg-white transition-colors flex items-center justify-center"
                        >
                          Xem tất cả kết quả{" "}
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                      </div>
                    </div>
                  ) : !isSearching ? (
                    <div className="p-8 text-center">
                      <p className="text-sm text-vercel-text font-medium mb-1">
                        Không tìm thấy "{searchQuery}"
                      </p>
                      <p className="text-xs text-vercel-muted">
                        Vui lòng kiểm tra lại lỗi chính tả hoặc dùng từ khóa
                        khác.
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Account */}
            <Link
              to="/account"
              className="text-vercel-muted hover:text-vercel-text transition-colors p-1"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Giỏ hàng */}
            <Link
              to="/cart"
              className="text-vercel-muted hover:text-vercel-text transition-colors relative flex items-center p-1"
            >
              <ShoppingBag className="w-5 h-5" />
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden text-vercel-muted hover:text-vercel-text transition-colors p-1"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div
        className={`md:hidden absolute top-full left-0 w-full bg-vercel-card border-b border-vercel-border shadow-2xl transition-all duration-300 overflow-hidden ${isMobileMenuOpen ? "max-h-[400px] border-t" : "max-h-0"}`}
      >
        <nav className="flex flex-col p-4 space-y-4">
          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="font-bold text-vercel-text hover:text-blue-400"
          >
            Trang chủ
          </Link>
          <Link
            to="/products"
            onClick={() => setIsMobileMenuOpen(false)}
            className="font-bold text-vercel-text hover:text-blue-400"
          >
            Tất cả Sản phẩm
          </Link>
          <div className="pl-4 space-y-3 border-l-2 border-vercel-border">
            <Link
              to="/products?category=ao"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-sm text-vercel-muted hover:text-vercel-text"
            >
              Áo thời trang
            </Link>
            <Link
              to="/products?category=quan"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-sm text-vercel-muted hover:text-vercel-text"
            >
              Quần phá cách
            </Link>
            <Link
              to="/products?category=giay"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-sm text-vercel-muted hover:text-vercel-text"
            >
              Giày Sneaker
            </Link>
            <Link
              to="/products?category=tui"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-sm text-vercel-muted hover:text-vercel-text"
            >
              Phụ kiện & Túi
            </Link>
          </div>
          <Link
            to="/products?sale=true"
            onClick={() => setIsMobileMenuOpen(false)}
            className="font-bold text-red-500 hover:text-red-400"
          >
            Sale Off
          </Link>
          <Link
            to="/contact"
            onClick={() => setIsMobileMenuOpen(false)}
            className="font-bold text-vercel-text hover:text-blue-400"
          >
            Liên hệ
          </Link>
        </nav>
      </div>
    </header>
  );
}
