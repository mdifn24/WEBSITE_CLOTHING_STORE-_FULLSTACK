// src/pages/customer/policy/ShippingPolicy.tsx
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function ShippingPolicy() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 pb-24">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-vercel-muted hover:text-vercel-text transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại trang chủ
      </Link>

      <h1 className="text-3xl font-black text-vercel-text mb-8">
        Chính sách vận chuyển
      </h1>

      <div className="space-y-8 text-vercel-muted leading-relaxed bg-vercel-card border border-vercel-border rounded-2xl p-6 md:p-10">
        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            1. Phí giao hàng
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Miễn phí vận chuyển (Freeship):</strong> Áp dụng cho mọi
              đơn hàng có tổng giá trị thanh toán cuối cùng từ{" "}
              <strong>500.000 VNĐ</strong> trở lên trên toàn quốc.
            </li>
            <li>
              <strong>Phí vận chuyển tiêu chuẩn:</strong> Đối với đơn hàng dưới
              500.000 VNĐ, mức phí vận chuyển đồng giá là{" "}
              <strong>30.000 VNĐ/đơn</strong> cho mọi tỉnh thành.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            2. Thời gian giao hàng dự kiến
          </h2>
          <p className="mb-3">
            TRILUX hợp tác với các đơn vị vận chuyển uy tín để đảm bảo hàng hóa
            đến tay bạn nhanh nhất:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Nội thành TP. Hồ Chí Minh & Hà Nội:</strong> 1 - 2 ngày
              làm việc.
            </li>
            <li>
              <strong>Các Tỉnh/Thành phố khác:</strong> 2 - 4 ngày làm việc.
            </li>
            <li>
              <em>
                Lưu ý: Thời gian giao hàng có thể kéo dài hơn dự kiến trong các
                dịp Lễ/Tết hoặc do điều kiện thời tiết bất khả kháng.
              </em>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            3. Tra cứu đơn hàng
          </h2>
          <p>
            Ngay sau khi đơn hàng được bàn giao cho đơn vị vận chuyển, trạng
            thái đơn hàng trên hệ thống sẽ được cập nhật thành "Đang giao hàng"
            (SHIPPING). Bạn có thể truy cập vào mục{" "}
            <strong>Lịch sử đơn hàng</strong> trong tài khoản cá nhân để theo
            dõi tiến độ.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            4. Quy định nhận hàng
          </h2>
          <p>
            Khách hàng được quyền <strong>kiểm tra ngoại quan gói hàng</strong>{" "}
            và <strong>kiểm tra số lượng, màu sắc, kích cỡ sản phẩm</strong>{" "}
            trước khi thanh toán. Tuy nhiên, quý khách vui lòng không mặc thử
            sản phẩm hoặc làm rách niêm phong tem mác trước khi thanh toán thành
            công.
          </p>
        </section>
      </div>
    </div>
  );
}
