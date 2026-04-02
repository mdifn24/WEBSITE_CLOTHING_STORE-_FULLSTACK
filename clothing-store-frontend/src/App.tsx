// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import type { JSX } from "react";

// --- IMPORT ADMIN COMPONENTS ---
import AdminLayout from "./layouts/AdminLayout/AdminLayout";
import AdminLogin from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import CategoryManagement from "./pages/admin/CategoryManagement";
import ProductManagement from "./pages/admin/ProductManagement";
import ProductForm from "./pages/admin/ProductForm";
import VoucherManagement from "./pages/admin/VoucherManagement";
import VoucherForm from "./pages/admin/VoucherForm";
import OrderManagement from "./pages/admin/OrderManagement";
import OrderDetailManagement from "./pages/admin/OrderDetailManagement";
import CustomerManagement from "./pages/admin/CustomerManagement";
import ContactManagement from "./pages/admin/ContactManagement";
import ReviewManagement from "./pages/admin/ReviewManagement";
import ChatManagement from "./pages/admin/ChatManagement";

// --- IMPORT CUSTOMER COMPONENTS ---
import CustomerLayout from "./layouts/CustomerLayout/CustomerLayout";
import CustomerLogin from "./pages/customer/Login";
import Register from "./pages/customer/Register";
import ForgotPassword from "./pages/customer/ForgotPassword";
import ResetPassword from "./pages/customer/ResetPassword";
import OAuth2Redirect from "./pages/customer/OAuth2Redirect";

// --- IMPORT ACCOUNT PAGES ---
import Profile from "./pages/customer/account/Profile";
import Addresses from "./pages/customer/account/Addresses";
import AccountLayout from "./pages/customer/account/AccountLayout";
import Orders from "./pages/customer/account/Orders";
import Vouchers from "./pages/customer/account/Vouchers";
import Reviews from "./pages/customer/account/Reviews";
import ChangePassword from "./pages/customer/account/ChangePassword";
import Contact from "./pages/customer/Contact";
import About from "./pages/customer/About";
import Home from "./pages/customer/Home";
import Shop from "./pages/customer/Shop";
import ProductDetail from "./pages/customer/ProductDetail";
import Cart from "./pages/customer/Cart";
import PaymentResult from "./pages/customer/PaymentResult";
import OrderDetail from "./pages/customer/account/OrderDetail";
import ReturnPolicy from "./pages/customer/policy/ReturnPolicy";
import ShippingPolicy from "./pages/customer/policy/ShippingPolicy";
import PrivacyPolicy from "./pages/customer/policy/PrivacyPolicy";
import Terms from "./pages/customer/policy/Terms";

// --- IMPORT POLICY PAGES (MỚI THÊM) ---

// --- PRIVATE ROUTE (BẢO VỆ ADMIN) ---
const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};

// --- BẢO VỆ TÀI KHOẢN KHÁCH HÀNG ---
const CustomerPrivateRoute = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ==========================================
            1. AUTH ROUTES (KHÔNG CÓ HEADER/FOOTER)
        ========================================== */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/login" element={<CustomerLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/oauth2/redirect" element={<OAuth2Redirect />} />

        {/* ==========================================
            2. CUSTOMER STOREFRONT (CÓ HEADER/FOOTER)
        ========================================== */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="contact" element={<Contact />} />
          <Route path="about" element={<About />} />
          <Route path="products" element={<Shop />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="cart" element={<Cart />} />
          <Route path="payment-result" element={<PaymentResult />} />

          {/* CÁC TRANG CHÍNH SÁCH (MỚI THÊM) */}
          <Route path="policy/return" element={<ReturnPolicy />} />
          <Route path="policy/shipping" element={<ShippingPolicy />} />
          <Route path="policy/privacy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<Terms />} />

          {/* GROUP TRANG ACCOUNT (Được bảo vệ bằng CustomerPrivateRoute) */}
          <Route
            path="account"
            element={
              <CustomerPrivateRoute>
                <AccountLayout />
              </CustomerPrivateRoute>
            }
          >
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<Profile />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:code" element={<OrderDetail />} />
            <Route path="vouchers" element={<Vouchers />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="change-password" element={<ChangePassword />} />
          </Route>
        </Route>

        {/* ==========================================
            3. ADMIN PANEL (CÓ SIDEBAR/HEADER)
        ========================================== */}
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="categories" element={<CategoryManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="products/create" element={<ProductForm />} />
          <Route path="products/edit/:id" element={<ProductForm />} />
          <Route path="vouchers" element={<VoucherManagement />} />
          <Route path="vouchers/create" element={<VoucherForm />} />
          <Route path="vouchers/edit/:id" element={<VoucherForm />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="orders/:code" element={<OrderDetailManagement />} />
          <Route path="customers" element={<CustomerManagement />} />
          <Route path="contacts" element={<ContactManagement />} />
          <Route path="reviews" element={<ReviewManagement />} />
          <Route path="chat" element={<ChatManagement />} />
        </Route>

        {/* ==========================================
            4. NOT FOUND PAGE (404)
        ========================================== */}
        <Route
          path="*"
          element={
            <div className="flex h-screen items-center justify-center text-vercel-muted bg-vercel-dark">
              404 - Không tìm thấy trang
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
