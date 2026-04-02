// src/pages/customer/policy/Terms.tsx
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Terms() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 pb-24">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-vercel-muted hover:text-vercel-text transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại trang chủ
      </Link>

      <h1 className="text-3xl font-black text-vercel-text mb-8">
        Điều khoản dịch vụ
      </h1>

      <div className="space-y-8 text-vercel-muted leading-relaxed bg-vercel-card border border-vercel-border rounded-2xl p-6 md:p-10">
        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            1. Chấp thuận điều khoản
          </h2>
          <p>
            Khi truy cập và mua sắm tại website TRILUX, bạn đồng ý tuân thủ các
            điều khoản và điều kiện được quy định tại trang này. TRILUX bảo lưu
            quyền thay đổi, chỉnh sửa, thêm hoặc lược bỏ bất kỳ phần nào trong
            Điều khoản dịch vụ này vào bất cứ lúc nào. Các thay đổi có hiệu lực
            ngay khi được đăng trên trang web mà không cần thông báo trước.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            2. Trách nhiệm của người dùng
          </h2>
          <p>
            Bạn cam kết cung cấp thông tin cá nhân (Tên, Số điện thoại, Địa chỉ)
            chính xác khi đăng ký tài khoản hoặc đặt hàng. Bạn chịu trách nhiệm
            bảo mật thông tin tài khoản và mật khẩu của mình. TRILUX không chịu
            trách nhiệm đối với những thiệt hại phát sinh do thông tin bị rò rỉ
            từ phía người dùng.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            3. Thông tin sản phẩm và giá cả
          </h2>
          <p>
            Chúng tôi cố gắng đảm bảo thông tin sản phẩm và giá cả hiển thị trên
            website là chính xác nhất. Tuy nhiên, đôi khi vẫn có thể xảy ra sai
            sót. Nếu chúng tôi phát hiện lỗi về giá của bất kỳ sản phẩm nào
            trong đơn hàng của bạn, chúng tôi sẽ thông báo cho bạn sớm nhất có
            thể và cung cấp tùy chọn xác nhận lại đơn hàng với giá chính xác
            hoặc hủy đơn hàng.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            4. Sở hữu trí tuệ
          </h2>
          <p>
            Mọi nội dung, hình ảnh sản phẩm, thiết kế đồ họa, biểu tượng và mã
            nguồn trên trang web này đều thuộc quyền sở hữu của TRILUX. Mọi hành
            vi sao chép, phân phối hoặc sử dụng lại cho mục đích thương mại mà
            không có sự cho phép bằng văn bản từ TRILUX đều bị nghiêm cấm.
          </p>
        </section>
      </div>
    </div>
  );
}
