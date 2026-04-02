// src/pages/customer/About.tsx
import { Heart, Target, Shield, Users, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function About() {
  return (
    <div className="py-12 space-y-24">
      {/* 1. HERO SECTION */}
      <section className="text-center max-w-3xl mx-auto px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-vercel-text mb-6">
          Định hình lại phong cách <br className="hidden md:block" /> thời trang
          của bạn
        </h1>
        <p className="text-lg text-vercel-muted leading-relaxed">
          Chúng tôi không chỉ bán quần áo. Chúng tôi mang đến sự tự tin, thoải
          mái và một phong cách sống hiện đại thông qua những thiết kế tối giản
          nhưng tinh tế.
        </p>
      </section>

      {/* 2. IMAGE GALLERY (Mô phỏng) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4 max-w-6xl mx-auto">
        <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-vercel-card border border-vercel-border flex items-center justify-center">
          <img
            src="../../../../public/images/hieuthuhai1.jpg"
            alt="Fashion 1"
            className="w-full h-full object-cover opacity-80 hover:opacity-100 hover:scale-105 transition-all duration-700"
          />
        </div>
        <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-vercel-card border border-vercel-border flex items-center justify-center md:-translate-y-8">
          <img
            src="../../../../public/images/hieuthuhai2.jpg"
            alt="Fashion 2"
            className="w-full h-full object-cover opacity-80 hover:opacity-100 hover:scale-105 transition-all duration-700"
          />
        </div>
        <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-vercel-card border border-vercel-border flex items-center justify-center">
          <img
            src="../../../../public/images/hieuthuhai3.jpg"
            alt="Fashion 3"
            className="w-full h-full object-cover opacity-80 hover:opacity-100 hover:scale-105 transition-all duration-700"
          />
        </div>
      </section>

      {/* 3. BRAND VALUES */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-vercel-text">
            Giá trị cốt lõi
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: Heart,
              title: "Đam mê",
              desc: "Tận tâm trong từng đường kim mũi chỉ, mang lại sản phẩm hoàn hảo nhất.",
            },
            {
              icon: Target,
              title: "Đổi mới",
              desc: "Không ngừng sáng tạo để bắt kịp và dẫn đầu các xu hướng thời trang.",
            },
            {
              icon: Shield,
              title: "Chất lượng",
              desc: "Lựa chọn chất liệu cao cấp, thân thiện với môi trường và bền bỉ.",
            },
            {
              icon: Users,
              title: "Khách hàng",
              desc: "Trải nghiệm của bạn là ưu tiên số 1 trong mọi quyết định của chúng tôi.",
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-vercel-card border border-vercel-border rounded-2xl p-8 hover:border-vercel-muted transition-colors"
              >
                <div className="w-12 h-12 bg-vercel-dark rounded-xl flex items-center justify-center mb-6">
                  <Icon className="w-6 h-6 text-vercel-text" />
                </div>
                <h3 className="text-xl font-bold text-vercel-text mb-3">
                  {item.title}
                </h3>
                <p className="text-vercel-muted text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. OUR STORY (TIMELINE) */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-vercel-text">
            Hành trình của chúng tôi
          </h2>
        </div>
        <div className="space-y-12">
          {[
            {
              year: "2020",
              title: "Khởi đầu khiêm tốn",
              desc: "A-STORE được thành lập với một cửa hàng nhỏ tại TP.HCM, mang theo khát vọng định hình lại thị trường thời trang Việt.",
            },
            {
              year: "2022",
              title: "Mở rộng quy mô",
              desc: "Ra mắt bộ sưu tập 'Minimalist' gây tiếng vang lớn, thu hút hàng ngàn khách hàng trẻ yêu thích sự tối giản.",
            },
            {
              year: "2024",
              title: "Chuyển đổi số",
              desc: "Ra mắt nền tảng thương mại điện tử riêng biệt, mang trải nghiệm mua sắm trực tuyến mượt mà đến mọi miền đất nước.",
            },
            {
              year: "Hiện tại",
              title: "Phát triển bền vững",
              desc: "Hướng tới việc sử dụng 100% chất liệu tái chế, cam kết bảo vệ môi trường trong ngành công nghiệp thời trang.",
            },
          ].map((event, index) => (
            <div
              key={index}
              className="flex flex-col md:flex-row gap-6 md:gap-12 items-start group"
            >
              <div className="md:w-1/4 pt-2">
                <span className="text-2xl font-black text-vercel-text opacity-50 group-hover:opacity-100 transition-opacity">
                  {event.year}
                </span>
              </div>
              <div className="md:w-3/4 relative">
                {/* Đường gạch ngang trang trí */}
                <div className="hidden md:block absolute -left-12 top-4 w-6 h-px bg-vercel-border group-hover:bg-vercel-text transition-colors"></div>

                <h3 className="text-xl font-bold text-vercel-text mb-3">
                  {event.title}
                </h3>
                <p className="text-vercel-muted leading-relaxed">
                  {event.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. FOUNDER / MISSION */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="bg-vercel-card border border-vercel-border rounded-3xl overflow-hidden flex flex-col md:flex-row items-center">
          <div className="w-full md:w-1/2 p-8 md:p-16">
            <h2 className="text-sm font-bold tracking-widest text-vercel-muted uppercase mb-4">
              Sứ mệnh của chúng tôi
            </h2>
            <p className="text-xl md:text-2xl font-medium text-vercel-text leading-tight mb-8">
              "Thời trang không chỉ là vẻ bề ngoài, nó là ngôn ngữ không lời thể
              hiện bạn là ai. Chúng tôi muốn giúp mọi người nói lên câu chuyện
              của chính mình một cách tự tin nhất."
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-vercel-dark rounded-full overflow-hidden border border-vercel-border">
                {/* Ảnh đại diện giả lập (Có thể thay bằng ảnh thật) */}
                <img
                  src="https://ui-avatars.com/api/?name=Tri+Tran&background=111&color=fff"
                  alt="Tri Tran"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="font-bold text-vercel-text">Trí Trần</p>
                <p className="text-sm text-vercel-muted">Founder & CEO</p>
              </div>
            </div>
          </div>
          <div className="w-full md:w-1/2 h-64 md:h-full bg-vercel-dark">
            <img
              src="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&h=800&fit=crop"
              alt="Store Inside"
              className="w-full h-full object-cover opacity-80"
            />
          </div>
        </div>
      </section>

      {/* 6. CTA */}
      <section className="text-center pb-12">
        <h2 className="text-2xl font-bold text-vercel-text mb-6">
          Bạn đã sẵn sàng thay đổi phong cách?
        </h2>
        <Link
          to="/products"
          className="inline-flex items-center px-8 py-4 bg-vercel-text text-vercel-dark font-bold rounded-xl hover:bg-white hover:scale-105 transition-all"
        >
          Khám phá bộ sưu tập <ArrowRight className="w-5 h-5 ml-2" />
        </Link>
      </section>
    </div>
  );
}
