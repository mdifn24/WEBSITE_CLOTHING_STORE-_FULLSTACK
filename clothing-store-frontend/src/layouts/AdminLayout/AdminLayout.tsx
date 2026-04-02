import { Outlet } from "react-router-dom";
import Sidebar from "../../components/admin/Sidebar";
import Header from "../../components/admin/Header";

export default function AdminLayout() {
  return (
    <div className="flex h-screen w-full bg-vercel-dark text-vercel-text overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden relative">
        <Header />
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {/* Outlet là nơi render các component con (Pages) dựa theo Router */}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
