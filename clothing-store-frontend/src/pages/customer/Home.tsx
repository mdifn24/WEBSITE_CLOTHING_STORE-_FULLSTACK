import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Truck, HomeIcon, CreditCard, Phone, ArrowRight } from "lucide-react";
import { productService } from "../../services/product.service";
import ProductCard, {
  ProductCardSkeleton,
} from "../../components/customer/ProductCard";
import type { ProductResponse } from "../../types/product.type";

export default function Home() {
  const [bestSellers, setBestSellers] = useState<ProductResponse[]>([]);
  const [saleProducts, setSaleProducts] = useState<ProductResponse[]>([]);
  const [newArrivals, setNewArrivals] = useState<ProductResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Đã mặc định là true

  const [currentSlide, setCurrentSlide] = useState(0);
  const banners = [
    "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1600&h=600&fit=crop",
    "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&h=600&fit=crop",
  ];

  // Auto Slider
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  // Fetch Data (Gọi 3 API song song để tối ưu tốc độ)
  useEffect(() => {
    let isMounted = true;
    // BỎ DÒNG setIsLoading(true) Ở ĐÂY VÌ ĐÃ KHỞI TẠO LÀ TRUE

    Promise.all([
      productService.getAll({
        sortBy: "soldQuantity",
        sortDir: "desc",
        size: 4,
      }), // Best Seller
      productService.getAll({ isSale: true, size: 4 }), // Sale Selection
      productService.getAll({ sortBy: "createdAt", sortDir: "desc", size: 4 }), // New Arrivals
    ])
      .then(([bestRes, saleRes, newRes]) => {
        if (isMounted) {
          setBestSellers(bestRes.content);
          setSaleProducts(saleRes.content);
          setNewArrivals(newRes.content);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (isMounted) setIsLoading(false); // Chỉ cập nhật false khi xong
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO BANNER SLIDER */}
      <section className="relative w-full h-[400px] md:h-[600px] rounded-3xl overflow-hidden mt-6">
        {banners.map((img, idx) => (
          <img
            key={idx}
            src={img}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${idx === currentSlide ? "opacity-100" : "opacity-0"}`}
            alt="Banner TRILUX"
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent flex items-center">
          <div className="px-8 md:px-16 max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
              Bộ Sưu Tập <br />
              <span className="text-vercel-text">Minimalist</span> 2026
            </h1>
            <p className="text-gray-300 text-lg mb-8">
              Nâng tầm phong cách sống với những thiết kế tối giản, tinh tế từ
              TRILUX.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center px-8 py-3 bg-vercel-text text-vercel-dark font-bold rounded-full hover:bg-white transition-colors"
            >
              Mua sắm ngay <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-3 h-3 rounded-full transition-colors ${idx === currentSlide ? "bg-vercel-text" : "bg-white/50"}`}
            ></button>
          ))}
        </div>
      </section>

      {/* 2. POLICY */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
        {[
          {
            icon: Truck,
            title: "Miễn phí vận chuyển",
            desc: "Cho đơn hàng từ 500k",
          },
          {
            icon: HomeIcon,
            title: "Giao hàng tận nhà",
            desc: "Toàn quốc 2-4 ngày",
          },
          {
            icon: CreditCard,
            title: "Thanh toán COD",
            desc: "Nhận hàng rồi thanh toán",
          },
          {
            icon: Phone,
            title: "Hotline 1900.1234",
            desc: "Hỗ trợ khách hàng 24/7",
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className="bg-vercel-card border border-vercel-border rounded-2xl p-6 text-center hover:border-vercel-muted transition-colors"
          >
            <item.icon className="w-8 h-8 text-vercel-text mx-auto mb-3" />
            <h3 className="font-bold text-vercel-text text-sm mb-1">
              {item.title}
            </h3>
            <p className="text-xs text-vercel-muted">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* 3. CATEGORY HIGHLIGHT */}
      <section>
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-2xl font-bold text-vercel-text">
            Danh mục nổi bật
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              name: "Áo thời trang",
              url: "ao&categoryId=14",
              img: "../../../../public/images/shirt.jpg",
            },
            {
              name: "Quần phá cách",
              url: "ao&categoryId=15",
              img: "../../../../public/images/quan.jpeg",
            },
            {
              name: "Giày Sneaker",
              url: "ao&categoryId=16",
              img: "../../../../public/images/lv.png",
            },
            {
              name: "Túi xách",
              url: "ao&categoryId=17",
              img: "../../../../public/images/phukien.jpeg",
            },
          ].map((cat, idx) => (
            <Link
              key={idx}
              to={`/products?category=${cat.url}`}
              className="group relative rounded-2xl overflow-hidden aspect-[4/5]"
            >
              <img
                src={cat.img}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                <span className="text-white font-bold text-lg group-hover:text-vercel-text transition-colors">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. BEST SELLER */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold text-vercel-text">
              Sản phẩm nổi bật
            </h2>
            <p className="text-sm text-vercel-muted mt-1">
              Những thiết kế được yêu thích nhất
            </p>
          </div>
          <Link
            to="/products?sort=soldQuantity"
            className="text-sm font-medium text-vercel-text hover:underline"
          >
            Xem tất cả
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {isLoading
            ? Array(4)
                .fill(0)
                .map((_, i) => <ProductCardSkeleton key={i} />)
            : bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>

      {/* 5. SALE SELECTION */}
      <section className="bg-vercel-card border border-vercel-border rounded-3xl p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-red-400 flex items-center">
              Sale Selection{" "}
              <span className="ml-3 px-2 py-0.5 bg-red-500 text-white text-xs rounded animate-pulse">
                HOT
              </span>
            </h2>
            <p className="text-sm text-vercel-muted mt-1">
              Săn ngay sản phẩm giảm giá cực sâu
            </p>
          </div>
          <Link
            to="/products?sale=true"
            className="text-sm font-medium text-red-400 hover:underline"
          >
            Xem tất cả Sale
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
          {isLoading ? (
            Array(4)
              .fill(0)
              .map((_, i) => <ProductCardSkeleton key={i} />)
          ) : saleProducts.length > 0 ? (
            saleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <p className="col-span-full text-vercel-muted text-center py-10">
              Hiện chưa có chương trình giảm giá nào.
            </p>
          )}
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold text-vercel-text">
              New Arrivals
            </h2>
            <p className="text-sm text-vercel-muted mt-1">
              Hàng mới về - Đón đầu xu hướng
            </p>
          </div>
          <Link
            to="/products?sort=new"
            className="text-sm font-medium text-vercel-text hover:underline"
          >
            Xem tất cả
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {isLoading
            ? Array(4)
                .fill(0)
                .map((_, i) => <ProductCardSkeleton key={i} />)
            : newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
        <div className="text-center">
          <Link
            to="/products"
            className="inline-flex items-center px-10 py-4 border-2 border-vercel-text text-vercel-text font-bold rounded-full hover:bg-vercel-text hover:text-vercel-dark transition-all"
          >
            Xem toàn bộ sản phẩm
          </Link>
        </div>
      </section>
    </div>
  );
}
