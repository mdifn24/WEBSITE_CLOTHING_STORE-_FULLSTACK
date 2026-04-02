// src/pages/customer/policy/ReturnPolicy.tsx
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function ReturnPolicy() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 pb-24">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-vercel-muted hover:text-vercel-text transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại trang chủ
      </Link>

      <h1 className="text-3xl font-black text-vercel-text mb-8">
        Chính sách đổi trả
      </h1>

      <div className="space-y-8 text-vercel-muted leading-relaxed bg-vercel-card border border-vercel-border rounded-2xl p-6 md:p-10">
        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            1. Điều kiện đổi trả
          </h2>
          <p className="mb-3">
            Tại TRILUX, chúng tôi hỗ trợ khách hàng đổi/trả sản phẩm trong vòng{" "}
            <strong>30 ngày</strong> kể từ ngày nhận hàng với các điều kiện sau:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Sản phẩm còn nguyên tem mác, chưa qua sử dụng, giặt ủi hoặc có mùi
              lạ.
            </li>
            <li>
              Sản phẩm không bị hư hỏng do tác nhân bên ngoài sau khi nhận hàng.
            </li>
            <li>
              Có đầy đủ hóa đơn mua hàng hoặc thông tin đơn hàng trên hệ thống.
            </li>
            <li>
              Không áp dụng đổi trả đối với các sản phẩm nằm trong chương trình
              Flash Sale hoặc xả kho giảm giá trên 50%.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            2. Quy trình xử lý
          </h2>
          <ul className="list-decimal pl-5 space-y-2">
            <li>
              <strong>Bước 1:</strong> Đăng nhập vào tài khoản, chọn đơn hàng
              cần trả và nhấn "Yêu cầu trả hàng", hoặc liên hệ trực tiếp qua
              Hotline/Fanpage của TRILUX.
            </li>
            <li>
              <strong>Bước 2:</strong> Gửi lại sản phẩm về kho của TRILUX theo
              địa chỉ được cung cấp (Khách hàng vui lòng thanh toán phí ship 1
              chiều nếu lỗi không thuộc về nhà sản xuất).
            </li>
            <li>
              <strong>Bước 3:</strong> Sau khi TRILUX nhận và kiểm tra tình
              trạng hàng hóa, chúng tôi sẽ tiến hành gửi sản phẩm đổi mới hoặc
              hoàn tiền trong vòng 3-5 ngày làm việc.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-vercel-text mb-4">
            3. Hoàn tiền
          </h2>
          <p>
            Trường hợp khách hàng trả hàng và yêu cầu hoàn tiền, TRILUX sẽ hoàn
            lại số tiền vào tài khoản ngân hàng hoặc ví điện tử (VNPay) mà quý
            khách đã sử dụng để thanh toán. Thời gian nhận tiền dao động từ 1-7
            ngày tùy thuộc vào ngân hàng xử lý.
          </p>
        </section>
      </div>
    </div>
  );
}
