// src/components/customer/Footer.tsx
import {
  Facebook,
  Instagram,
  Youtube,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-vercel-card border-t border-vercel-border pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Cột 1: About */}
          <div>
            <div className="flex items-center mb-6">
              <span className="font-bold text-xl text-vercel-text tracking-wide">
                TRILUX
              </span>
            </div>
            <p className="text-vercel-muted text-sm leading-relaxed mb-6">
              Thời trang tối giản, chất lượng tối đa. Mang đến cho bạn sự tự tin
              trong từng nhịp sống hiện đại.
            </p>
          </div>

          {/* Cột 2: Chính sách */}
          <div>
            <h3 className="text-vercel-text font-bold text-lg mb-6">
              Chính sách
            </h3>
            <ul className="space-y-4">
              <li>
                <Link
                  to="/policy/return"
                  className="text-vercel-muted hover:text-vercel-text transition-colors text-sm"
                >
                  Chính sách đổi trả
                </Link>
              </li>
              <li>
                <Link
                  to="/policy/shipping"
                  className="text-vercel-muted hover:text-vercel-text transition-colors text-sm"
                >
                  Chính sách vận chuyển
                </Link>
              </li>
              <li>
                <Link
                  to="/policy/privacy"
                  className="text-vercel-muted hover:text-vercel-text transition-colors text-sm"
                >
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-vercel-muted hover:text-vercel-text transition-colors text-sm"
                >
                  Điều khoản dịch vụ
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 3: Liên hệ */}
          <div>
            <h3 className="text-vercel-text font-bold text-lg mb-6">Liên hệ</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <MapPin className="w-5 h-5 text-vercel-muted mr-3 flex-shrink-0 mt-0.5" />
                <span className="text-vercel-muted text-sm leading-relaxed">
                  219 Đường 3/8, Quận 1, TP. Hồ Chí Minh
                </span>
              </li>
              <li className="flex items-center">
                <Phone className="w-5 h-5 text-vercel-muted mr-3 flex-shrink-0" />
                <span className="text-vercel-muted text-sm">0987.654.321</span>
              </li>
              <li className="flex items-center">
                <Mail className="w-5 h-5 text-vercel-muted mr-3 flex-shrink-0" />
                <span className="text-vercel-muted text-sm">
                  contact@trilux.vn
                </span>
              </li>
            </ul>
          </div>

          {/* Cột 4: Social */}
          <div>
            <h3 className="text-vercel-text font-bold text-lg mb-6">
              Kết nối với chúng tôi
            </h3>
            <div className="flex space-x-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center text-vercel-muted hover:text-blue-500 hover:border-blue-500 transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center text-vercel-muted hover:text-pink-500 hover:border-pink-500 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center text-vercel-muted hover:text-red-500 hover:border-red-500 transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center text-vercel-muted hover:text-vercel-text hover:border-vercel-text transition-colors font-bold"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-vercel-border pt-8 text-center flex flex-col md:flex-row justify-between items-center">
          <p className="text-vercel-muted text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} TRILUX. All rights reserved.
          </p>
          <div className="flex space-x-4">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
              alt="PayPal"
              className="h-6 opacity-50 grayscale hover:grayscale-0 transition-all"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
