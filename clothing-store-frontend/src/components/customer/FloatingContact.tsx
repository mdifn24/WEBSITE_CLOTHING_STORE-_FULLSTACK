import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageCircle,
  Phone,
  Facebook,
  X,
  Send,
  Minimize2,
  Sparkles,
} from "lucide-react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { chatService } from "../../services/chat.service";
import type { ChatMessage } from "../../types/chat.type";

// ==========================================
// CONSTANTS & CONFIG (Dữ liệu mẫu cho Bot)
// ==========================================
const CHATBOT_RESPONSES = {
  hours: "Cửa hàng TRILUX mở cửa từ 8:00 - 22:00 hàng ngày (kể cả lễ tết).",
  phone: "Số điện thoại CSKH của TRILUX: 1900.1234 (miễn phí).",
  address:
    "TRILUX hiện có 3 chi nhánh:\n1. 123 Lê Duẩn, Q.1, TP.HCM\n2. 456 Chùa Bộc, Q.Đống Đa, Hà Nội\n3. 789 Phan Châu Trinh, Q.Hải Châu, Đà Nẵng",
  consultation_prompt:
    "Vui lòng nhập chiều cao (cm) và cân nặng (kg) của bạn để TRILUX tư vấn size (Ví dụ: 1m70 65kg).",
} as const;

const QUICK_REPLIES = [
  { label: "Giờ mở cửa", key: "hours" },
  { label: "Số điện thoại", key: "phone" },
  { label: "Địa chỉ chi nhánh", key: "address" },
  { label: "Tư vấn size", key: "consultation_prompt" },
] as const;

export default function FloatingContact() {
  // --- States ---
  const [isExpanded, setIsExpanded] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  // --- Refs & Token ---
  const stompClient = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const token = localStorage.getItem("accessToken");

  // Tự động cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isChatOpen]);

  // ==========================================
  // WEBSOCKET & HISTORY LOGIC
  // ==========================================
  useEffect(() => {
    if (!isChatOpen || !token) return;

    let isMounted = true;

    // 1. Lấy lịch sử chat từ API
    chatService
      .getMyHistory()
      .then((data) => {
        if (isMounted) setMessages(data);
      })
      .catch(console.error);

    // 2. Cấu hình WebSocket
    const socketUrl =
      import.meta.env.VITE_API_URL?.replace("/api", "/ws-chat") ||
      "http://localhost:8080/ws-chat";

    const client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        if (isMounted) setIsConnected(true);
        // Subscribe nhận tin nhắn từ Admin
        client.subscribe("/user/queue/chat", (msg) => {
          const newMsg = JSON.parse(msg.body) as ChatMessage;
          if (isMounted) {
            setMessages((prev) => [...prev, newMsg]);
          }
        });
      },
      onDisconnect: () => {
        if (isMounted) setIsConnected(false);
      },
      onStompError: (frame) => {
        console.error("Broker reported error: " + frame.headers["message"]);
      },
    });

    client.activate();
    stompClient.current = client;

    return () => {
      isMounted = false;
      if (client.active) client.deactivate();
      stompClient.current = null;
      setIsConnected(false);
    };
  }, [isChatOpen, token]);

  // ==========================================
  // HANDLERS (Sử dụng useCallback để tránh lỗi impure function)
  // ==========================================

  // Gửi tin nhắn (Khách gõ hoặc từ Bot Prompt)
  const handleSendMessage = useCallback(
    (content: string, isFromInput = true) => {
      if (!content.trim()) return;

      const myMsg: ChatMessage = {
        id: Date.now(), // Gọi trong callback/event handler là hợp lệ
        content: content.trim(),
        senderRole: "CUSTOMER",
        timestamp: new Date().toISOString(),
        isRead: true,
        customerId: 0,
      };

      setMessages((prev) => [...prev, myMsg]);

      // Gửi qua WebSocket nếu là tin nhắn người dùng gõ
      if (stompClient.current?.active && isFromInput) {
        stompClient.current.publish({
          destination: "/app/chat.customer",
          body: JSON.stringify({ content: content.trim() }),
        });
      }

      if (isFromInput) setInputValue("");
    },
    [],
  );

  // Xử lý khi khách bấm vào các nút gợi ý nhanh (Bot trả lời)
  const handleBotQuickReply = useCallback(
    (content: string, botResponseKey: keyof typeof CHATBOT_RESPONSES) => {
      // Hiện câu hỏi của khách
      handleSendMessage(content, false);

      // Giả lập bot trả lời sau 0.5s
      setTimeout(() => {
        const botMsg: ChatMessage = {
          id: Date.now() + 1,
          content: CHATBOT_RESPONSES[botResponseKey],
          senderRole: "ADMIN",
          timestamp: new Date().toISOString(),
          isRead: true,
          customerId: 0,
        };
        setMessages((prev) => [...prev, botMsg]);
      }, 500);
    },
    [handleSendMessage],
  );

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* 1. KHUNG POPUP CHAT CHÍNH */}
      <div
        className={`bg-vercel-card border border-vercel-border shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 transform origin-bottom-right mb-4 w-80 sm:w-[400px] flex flex-col ${
          isChatOpen
            ? "scale-100 opacity-100 h-[550px]"
            : "scale-0 opacity-0 h-0 pointer-events-none"
        }`}
      >
        {/* Header Khung Chat */}
        <div className="bg-vercel-text text-vercel-dark p-4 flex justify-between items-center">
          <div>
            <h3 className="font-bold">TRILUX CSKH</h3>
            <p className="text-xs font-medium opacity-80 flex items-center">
              <span
                className={`w-2 h-2 rounded-full mr-1.5 ${isConnected ? "bg-green-500" : "bg-red-500"}`}
              ></span>
              {isConnected ? "Đang trực tuyến" : "Đang kết nối..."}
            </p>
          </div>
          <button
            onClick={() => setIsChatOpen(false)}
            className="hover:bg-black/10 p-1.5 rounded-lg transition-colors"
          >
            <Minimize2 className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung tin nhắn */}
        {!token ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-vercel-dark">
            <MessageCircle className="w-12 h-12 text-vercel-muted mb-4 opacity-50" />
            <p className="text-vercel-text font-medium mb-2">
              Yêu cầu đăng nhập
            </p>
            <p className="text-vercel-muted text-sm mb-4">
              Vui lòng đăng nhập để trao đổi trực tiếp với tư vấn viên.
            </p>
            <a
              href="/login"
              className="px-4 py-2 bg-vercel-text text-vercel-dark font-medium rounded-lg hover:bg-white transition-colors"
            >
              Đăng nhập ngay
            </a>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 bg-vercel-dark custom-scrollbar space-y-4">
            {messages.length === 0 && (
              <div className="max-w-[80%] px-4 py-2.5 bg-vercel-card border border-vercel-border text-vercel-text rounded-2xl text-sm rounded-tl-sm self-start">
                Xin chào! Tôi là Trợ lý Ảo TRILUX. Bạn cần tôi giúp gì?
              </div>
            )}

            {messages.map((msg, idx) => {
              const isCustomer = msg.senderRole === "CUSTOMER";
              return (
                <div
                  key={msg.id || idx}
                  className={`flex flex-col ${isCustomer ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                      isCustomer
                        ? "bg-vercel-text text-vercel-dark rounded-tr-sm"
                        : "bg-vercel-card border border-vercel-border text-vercel-text rounded-tl-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-vercel-muted mt-1 mx-1">
                    {new Date(msg.timestamp).toLocaleTimeString("vi-VN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Gợi ý nhanh (Quick Replies) */}
        {token && (
          <div className="bg-vercel-dark border-t border-vercel-border p-2">
            <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-hide">
              <div className="flex-shrink-0 flex items-center justify-center pl-1 pr-2">
                <Sparkles className="w-4 h-4 text-vercel-muted" />
              </div>
              {QUICK_REPLIES.map((reply) => (
                <button
                  key={reply.key}
                  onClick={() => handleBotQuickReply(reply.label, reply.key)}
                  className="flex-shrink-0 whitespace-nowrap text-xs font-medium px-3 py-1.5 bg-vercel-card border border-vercel-border text-vercel-text rounded-full hover:bg-vercel-text hover:text-vercel-dark transition-colors"
                >
                  {reply.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form nhập liệu */}
        {token && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="p-3 bg-vercel-card border-t border-vercel-border flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Nhập tin nhắn..."
              disabled={!isConnected}
              className="flex-1 bg-vercel-dark border border-vercel-border rounded-full px-4 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || !isConnected}
              className="w-9 h-9 flex items-center justify-center bg-vercel-text text-vercel-dark rounded-full hover:bg-white transition-colors disabled:opacity-50 flex-shrink-0"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>
        )}
      </div>

      {/* 2. CÁC NÚT LIÊN HỆ (Zalo, Phone, FB, Chat) */}
      <div
        className="relative"
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
      >
        {/* Danh sách các nút mở rộng khi hover */}
        <div
          className={`absolute bottom-full right-0 mb-4 flex flex-col gap-3 transition-all duration-300 origin-bottom ${
            isExpanded ? "scale-100 opacity-100" : "scale-0 opacity-0"
          }`}
        >
          {/* Hotline */}
          <a
            href="tel:19001234"
            title="Gọi điện ngay"
            className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
          >
            <Phone className="w-5 h-5" />
          </a>

          {/* Facebook Messenger */}
          <a
            href="https://m.me/trilux"
            target="_blank"
            rel="noreferrer"
            title="Nhắn tin qua Messenger"
            className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
          >
            <Facebook className="w-6 h-6" />
          </a>

          {/* Nút Zalo (Bổ sung mới) */}
          <a
            href="https://zalo.me/0987654321" // Thay số điện thoại của bạn vào đây
            target="_blank"
            rel="noreferrer"
            title="Chat qua Zalo"
            className="w-12 h-12 bg-blue-400 text-white font-bold rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform text-[11px]"
          >
            Zalo
          </a>

          {/* Nút mở nhanh Khung Chat (Nếu đang đóng) */}
          {!isChatOpen && (
            <button
              onClick={() => setIsChatOpen(true)}
              title="Chat trực tuyến"
              className="w-12 h-12 bg-vercel-text text-vercel-dark rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
            >
              <MessageCircle className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Nút Trigger Chính (Icon Message hoặc Icon X) */}
        <button
          onClick={() => !isChatOpen && setIsChatOpen(true)}
          className="w-14 h-14 bg-vercel-card border border-vercel-border rounded-full flex items-center justify-center shadow-xl hover:border-vercel-text transition-colors group z-10 relative"
        >
          {!isChatOpen ? (
            <>
              {/* Vòng tròn hiệu ứng sóng */}
              <div className="absolute inset-0 bg-vercel-text rounded-full animate-ping opacity-20"></div>
              <MessageCircle className="w-6 h-6 text-vercel-text group-hover:scale-110 transition-transform" />
            </>
          ) : (
            <X
              onClick={(e) => {
                e.stopPropagation();
                setIsChatOpen(false);
              }}
              className="w-6 h-6 text-vercel-muted hover:text-vercel-text"
            />
          )}
        </button>
      </div>
    </div>
  );
}
