import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Grid,
  Package,
  Ticket,
  ShoppingCart,
  Users,
  Star,
  MessageSquare,
  MessageCircle,
} from "lucide-react";

// Cấu hình menu ra một mảng để dễ mở rộng, không hardcode UI
const menuItems = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard, exact: true },
  { name: "Categories", path: "/admin/categories", icon: Grid },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Vouchers", path: "/admin/vouchers", icon: Ticket },
  { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Reviews", path: "/admin/reviews", icon: Star },
  { name: "Contacts", path: "/admin/contacts", icon: MessageSquare },
  { name: "Chat", path: "/admin/chat", icon: MessageCircle },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-vercel-card border-r border-vercel-border flex flex-col h-full">
      {/* Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-vercel-border">
        <span className="font-semibold text-lg tracking-wide">
          Admin TRILUX
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact} // Dùng end để match chính xác path /admin
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-md transition-colors duration-200 ${
                  isActive
                    ? "bg-vercel-hover text-vercel-text font-medium"
                    : "text-vercel-muted hover:bg-vercel-hover hover:text-vercel-text"
                }`
              }
            >
              <Icon className="w-5 h-5 mr-3" strokeWidth={2} />
              <span className="text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
