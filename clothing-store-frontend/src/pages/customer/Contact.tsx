// src/pages/customer/Contact.tsx
import React, { useState, useRef } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { contactService } from "../../services/contact.service";
import { AxiosError } from "axios";

export default function Contact() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<File[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      if (images.length + selectedFiles.length > 2) {
        alert("Chỉ được đính kèm tối đa 2 ảnh.");
        return;
      }
      setImages((prev) => [...prev, ...selectedFiles].slice(0, 2));
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("message", message);

    images.forEach((file) => {
      formData.append("imageFiles", file);
    });

    try {
      const resMessage = await contactService.submitContact(formData);
      setSuccess(resMessage);

      // Xóa form sau khi gửi thành công
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setImages([]);
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      setError(
        axiosError.response?.data?.message ||
          "Gửi phản hồi thất bại. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-vercel-text mb-4">
          Liên hệ với chúng tôi
        </h1>
        <p className="text-vercel-muted max-w-2xl mx-auto">
          Chúng tôi luôn sẵn sàng lắng nghe và giải quyết mọi thắc mắc của bạn.
          Vui lòng điền thông tin vào form bên dưới hoặc liên hệ trực tiếp qua
          các kênh hỗ trợ.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* LỀ TRÁI: THÔNG TIN SHOP & BẢN ĐỒ */}
        <div className="space-y-8">
          <div className="bg-vercel-card border border-vercel-border rounded-2xl p-8">
            <h3 className="text-xl font-bold text-vercel-text mb-6">
              Thông tin cửa hàng
            </h3>
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center mr-4 flex-shrink-0 mt-1">
                  <MapPin className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-bold text-vercel-text mb-1">Địa chỉ</h4>
                  <p className="text-vercel-muted text-sm leading-relaxed">
                    123 Đường Fashion, Phường Bến Nghé
                    <br />
                    Quận 1, TP. Hồ Chí Minh
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center mr-4 flex-shrink-0 mt-1">
                  <Phone className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h4 className="font-bold text-vercel-text mb-1">
                    Hotline CSKH
                  </h4>
                  <p className="text-vercel-text font-medium">1900 1234</p>
                  <p className="text-vercel-muted text-sm">
                    Miễn phí cước cuộc gọi
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center mr-4 flex-shrink-0 mt-1">
                  <Mail className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h4 className="font-bold text-vercel-text mb-1">
                    Email hỗ trợ
                  </h4>
                  <p className="text-vercel-text font-medium">
                    support@astore.vn
                  </p>
                  <p className="text-vercel-muted text-sm">
                    Phản hồi trong 24h làm việc
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-vercel-dark border border-vercel-border flex items-center justify-center mr-4 flex-shrink-0 mt-1">
                  <Clock className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h4 className="font-bold text-vercel-text mb-1">
                    Giờ mở cửa
                  </h4>
                  <p className="text-vercel-muted text-sm">
                    Thứ 2 - Chủ Nhật: 08:30 - 22:00
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-vercel-card border border-vercel-border rounded-2xl overflow-hidden h-80 relative group">
            {/* Bản đồ nhúng */}
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d62693.715381915594!2d106.68423834863282!3d10.860411999999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752787f1db2fcd%3A0x7cba0f3a6aea00d3!2s2%20Big%20-%20Big%20Men%20Fashion%20-%20Big%20Size%20Th%E1%BB%A7%20%C4%90%E1%BB%A9c!5e0!3m2!1sen!2s!4v1774457709634!5m2!1sen!2s"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="grayscale contrast-125 opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
            ></iframe>

            {/* Nút chuyển hướng mở Google Maps ở tab mới */}
            <a
              href="https://www.google.com/maps/place/YaMe.vn/@10.8308628,106.7487587,15z/data=!4m10!1m2!2m1!1syame+shop+qu%E1%BA%ADn+9!3m6!1s0x317527d4e7f051c1:0x5eaa32a7dd4f2b54!8m2!3d10.8308628!4d106.7678131!15sChJ5YW1lIHNob3AgcXXhuq1uIDlaFCISeWFtZSBzaG9wIHF14bqtbiA5kgEOY2xvdGhpbmdfc3RvcmWaAURDaTlEUVVsUlFVTnZaRU5vZEhsalJqbHZUMnRHVW1RelVsZE9XR2gzVjBaT01GUllUbHBXTURBeVlrVndhMU5zUlJBQuABAPoBBAgAEBs!16s%2Fg%2F11f60z88sw?entry=ttu&g_ep=EgoyMDI2MDMyMy4xIKXMDSoASAFQAw%3D%3D"
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-4 right-4 bg-vercel-dark border border-vercel-border text-vercel-text px-4 py-2 rounded-xl text-sm font-medium shadow-lg hover:bg-vercel-hover transition-all z-10 flex items-center"
              title="Mở trong Google Maps"
            >
              <MapPin className="w-4 h-4 mr-2 text-blue-400" />
              Xem trên bản đồ lớn
            </a>
          </div>
        </div>

        {/* LỀ PHẢI: FORM LIÊN HỆ */}
        <div className="bg-vercel-card border border-vercel-border rounded-2xl p-8">
          <h3 className="text-xl font-bold text-vercel-text mb-6">
            Gửi tin nhắn cho chúng tôi
          </h3>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center text-red-400 text-sm">
              <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
              {error}
            </div>
          )}

          {success ? (
            <div className="text-center py-10">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
              <h4 className="text-lg font-bold text-vercel-text mb-2">
                Đã gửi thành công!
              </h4>
              <p className="text-vercel-muted text-sm">{success}</p>
              <button
                onClick={() => setSuccess("")}
                className="mt-6 px-6 py-2 bg-vercel-dark border border-vercel-border text-vercel-text font-medium rounded-lg hover:bg-vercel-hover transition-colors"
              >
                Gửi tin nhắn khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-vercel-text mb-2">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 bg-vercel-dark border border-vercel-border rounded-xl text-vercel-text focus:outline-none focus:border-vercel-text"
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-vercel-text mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-vercel-dark border border-vercel-border rounded-xl text-vercel-text focus:outline-none focus:border-vercel-text"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-vercel-text mb-2">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-vercel-dark border border-vercel-border rounded-xl text-vercel-text focus:outline-none focus:border-vercel-text"
                  placeholder="0987.xxx.xxx"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-vercel-text mb-2">
                  Nội dung tin nhắn *
                </label>
                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 bg-vercel-dark border border-vercel-border rounded-xl text-vercel-text focus:outline-none focus:border-vercel-text min-h-[120px] resize-none"
                  placeholder="Bạn cần hỗ trợ gì?"
                ></textarea>
              </div>

              {/* Upload ảnh (Max 2) */}
              <div>
                <label className="block text-sm font-medium text-vercel-text mb-2">
                  Đính kèm hình ảnh (Tối đa 2 ảnh)
                </label>

                <div className="flex flex-wrap gap-4 items-center">
                  {images.length < 2 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-20 h-20 border-2 border-dashed border-vercel-border rounded-xl flex flex-col items-center justify-center text-vercel-muted hover:border-vercel-text hover:text-vercel-text transition-colors"
                    >
                      <Upload className="w-5 h-5 mb-1" />
                      <span className="text-[10px] font-medium uppercase">
                        Tải ảnh
                      </span>
                    </button>
                  )}

                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                  />

                  {images.map((file, idx) => (
                    <div
                      key={idx}
                      className="relative w-20 h-20 rounded-xl overflow-hidden border border-vercel-border group"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center py-3 px-4 bg-vercel-text text-vercel-dark font-bold rounded-xl hover:bg-white transition-colors disabled:opacity-50 mt-4"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-vercel-dark border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" /> Gửi tin nhắn
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
