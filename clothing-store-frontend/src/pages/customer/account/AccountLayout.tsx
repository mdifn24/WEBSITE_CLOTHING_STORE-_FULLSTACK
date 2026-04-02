// src/pages/customer/account/AccountLayout.tsx
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  User,
  MapPin,
  ShoppingBag,
  Ticket,
  Star,
  Lock,
  LogOut,
} from "lucide-react";

export default function AccountLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("Bạn có chắc chắn muốn đăng xuất?")) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate("/login");
    }
  };

  const navItems = [
    { path: "/account/profile", icon: User, label: "Thông tin cá nhân" },
    { path: "/account/addresses", icon: MapPin, label: "Sổ địa chỉ" },
    { path: "/account/orders", icon: ShoppingBag, label: "Đơn hàng của tôi" },
    { path: "/account/vouchers", icon: Ticket, label: "Kho Voucher" },
    { path: "/account/reviews", icon: Star, label: "Đánh giá sản phẩm" },
    { path: "/account/change-password", icon: Lock, label: "Đổi mật khẩu" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      {/* LEFT SIDEBAR */}
      <div className="md:col-span-1">
        <div className="bg-vercel-card border border-vercel-border rounded-2xl overflow-hidden sticky top-24">
          <div className="p-4 border-b border-vercel-border bg-vercel-dark">
            <h2 className="font-bold text-lg text-vercel-text">
              Tài khoản của bạn
            </h2>
          </div>
          <nav className="p-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                      isActive
                        ? "bg-vercel-text text-vercel-dark"
                        : "text-vercel-muted hover:bg-vercel-hover hover:text-vercel-text"
                    }`
                  }
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </NavLink>
              );
            })}

            <button
              onClick={handleLogout}
              className="w-full flex items-center px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-xl transition-colors mt-2"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Đăng xuất
            </button>
          </nav>
        </div>
      </div>

      {/* RIGHT CONTENT AREA (Outlet) */}
      <div className="md:col-span-3">
        <div className="bg-vercel-card border border-vercel-border rounded-2xl p-6 min-h-[500px]">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
