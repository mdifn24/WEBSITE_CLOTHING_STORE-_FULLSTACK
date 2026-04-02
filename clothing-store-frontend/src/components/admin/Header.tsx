// src/components/admin/Header.tsx
import { useState, useEffect, useRef } from "react";
import {
  Bell,
  LogOut,
  UserCircle,
  ShoppingBag,
  MessageSquare,
  Star,
  Mail,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

interface Notification {
  id: string;
  type: "ORDER" | "CHAT" | "CONTACT" | "REVIEW";
  title: string;
  message: string;
  link: string;
  timestamp: Date;
  isRead: boolean; // THÊM TRƯỜNG NÀY ĐỂ QUẢN LÝ BADGE
}

export default function Header() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Tính số lượng thông báo CHƯA ĐỌC để hiện ở Badge
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    const socketUrl =
      import.meta.env.VITE_API_URL.replace("/api", "") + "/ws-chat";
    const client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe("/topic/admin/notifications", (msg) => {
          const data = JSON.parse(msg.body);
          const newNoti: Notification = {
            ...data,
            id: Date.now().toString(),
            timestamp: new Date(),
            isRead: false, // Mặc định tin nhắn mới là chưa đọc
          };

          setNotifications((prev) => [newNoti, ...prev].slice(0, 10));

          const audio = new Audio(
            "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
          );
          audio.play().catch(() => {});
        });
      },
    });

    client.activate();
    return () => {
      client.deactivate();
    };
  }, []);

  // FIX: Khi nhấn vào chuông, đánh dấu TẤT CẢ là đã đọc để ẩn Badge đỏ ngay lập tức
  const toggleNotifications = () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown && unreadCount > 0) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    }
  };

  const handleLogout = () => {
    if (window.confirm("Bạn có chắc chắn muốn đăng xuất?")) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate("/admin/login", { replace: true });
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "ORDER":
        return <ShoppingBag className="w-4 h-4 text-blue-400" />;
      case "CHAT":
        return <MessageSquare className="w-4 h-4 text-green-400" />;
      case "REVIEW":
        return <Star className="w-4 h-4 text-yellow-400" />;
      case "CONTACT":
        return <Mail className="w-4 h-4 text-purple-400" />;
      default:
        return <Bell className="w-4 h-4 text-vercel-muted" />;
    }
  };

  return (
    <header className="h-16 bg-vercel-dark/80 backdrop-blur-md border-b border-vercel-border flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center">
        <h2 className="text-lg font-medium text-vercel-text">Dashboard</h2>
      </div>

      <div className="flex items-center space-x-6">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={toggleNotifications} // DÙNG HÀM MỚI TẠI ĐÂY
            className="text-vercel-muted hover:text-vercel-text transition-colors relative p-2 rounded-full hover:bg-vercel-hover"
          >
            <Bell className="w-5 h-5" />
            {/* BADGE: Chỉ hiện khi unreadCount > 0 */}
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[10px] text-white font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 bg-vercel-card border border-vercel-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-4 border-b border-vercel-border flex justify-between items-center bg-vercel-dark">
                <span className="font-bold text-sm text-vercel-text">
                  Thông báo mới
                </span>
                <button
                  onClick={() => setNotifications([])}
                  className="text-[10px] text-vercel-muted hover:text-vercel-text uppercase tracking-wider"
                >
                  Xóa tất cả
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-vercel-muted text-sm italic">
                    Không có thông báo nào mới.
                  </div>
                ) : (
                  notifications.map((noti) => (
                    <Link
                      key={noti.id}
                      to={noti.link}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-start p-4 hover:bg-vercel-hover border-b border-vercel-border/50 transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-vercel-dark mr-3 border border-vercel-border">
                        {getIcon(noti.type)}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-bold text-vercel-text truncate">
                          {noti.title}
                        </p>
                        <p className="text-xs text-vercel-muted line-clamp-2 mt-0.5">
                          {noti.message}
                        </p>
                        <p className="text-[10px] text-vercel-muted/50 mt-2 uppercase">
                          Vừa xong
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <UserCircle className="w-6 h-6 text-vercel-muted" />
            <span className="text-sm font-medium text-vercel-text hidden sm:block">
              Admin
            </span>
          </div>
          <div className="h-5 w-px bg-vercel-border hidden sm:block"></div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 p-1.5 rounded-md hover:bg-red-500/10 transition-colors group"
          >
            <LogOut className="w-4 h-4 text-vercel-muted group-hover:text-red-400" />
            <span className="text-sm font-medium text-vercel-muted group-hover:text-red-400 hidden sm:block">
              Logout
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
