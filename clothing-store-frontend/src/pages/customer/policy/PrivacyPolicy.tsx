// src/pages/customer/policy/PrivacyPolicy.tsx
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 pb-24">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-vercel-muted hover:text-vercel-text transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại trang chủ
      </Link>

      <h1 className="text-3xl font-black text-vercel-text mb-8">
        Chính sách bảo mật
      </h1>

      <div className="space-y-8 text-vercel-muted leading-relaxed bg-vercel-card border border-vercel-border rounded-2xl p-6 md:p-10">
        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            1. Mục đích thu thập thông tin cá nhân
          </h2>
          <p>
            TRILUX thu thập thông tin cá nhân của khách hàng (bao gồm Họ tên, Số
            điện thoại, Địa chỉ email, Địa chỉ giao hàng) nhằm mục đích:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Xử lý đơn đặt hàng và cung cấp dịch vụ giao nhận.</li>
            <li>
              Hỗ trợ khách hàng, giải quyết khiếu nại hoặc hỗ trợ đổi trả.
            </li>
            <li>
              Gửi thông báo về tình trạng đơn hàng, các chương trình khuyến mãi
              (nếu khách hàng đồng ý nhận).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            2. Phạm vi sử dụng thông tin
          </h2>
          <p>
            Thông tin cá nhân thu thập được sẽ chỉ được sử dụng trong nội bộ
            công ty. Chúng tôi cam kết không bán, chia sẻ hay trao đổi thông tin
            cá nhân của khách hàng cho bất kỳ bên thứ ba nào khác, ngoại trừ các
            đơn vị vận chuyển (để giao hàng) hoặc khi có yêu cầu hợp pháp từ cơ
            quan pháp luật.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            3. Thời gian lưu trữ thông tin
          </h2>
          <p>
            Dữ liệu cá nhân của khách hàng sẽ được lưu trữ trên máy chủ an toàn
            của TRILUX cho đến khi có yêu cầu hủy bỏ từ phía khách hàng (thông
            qua việc xóa tài khoản hoặc liên hệ trực tiếp với chúng tôi).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            4. Bảo mật thông tin thanh toán
          </h2>
          <p>
            TRILUX sử dụng cổng thanh toán của đối tác bên thứ ba (VNPay). Tất
            cả thông tin thẻ tín dụng/tài khoản ngân hàng của bạn đều được mã
            hóa bằng giao thức SSL và xử lý trực tiếp bởi đối tác cung cấp dịch
            vụ thanh toán. Chúng tôi không lưu trữ thông tin thẻ thanh toán của
            bạn trên máy chủ của mình.
          </p>
        </section>
      </div>
    </div>
  );
}
