// src/layouts/CustomerLayout/CustomerLayout.tsx
import { Outlet } from "react-router-dom";
import Header from "../../components/customer/Header";
import Footer from "../../components/customer/Footer";
import FloatingContact from "../../components/customer/FloatingContact";

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-vercel-dark text-vercel-text font-sans">
      <Header />

      {/* Main Content Area: Padding top để không bị đè bởi Sticky Header */}
      <main className="flex-grow pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      <Footer />

      <FloatingContact />
    </div>
  );
}
