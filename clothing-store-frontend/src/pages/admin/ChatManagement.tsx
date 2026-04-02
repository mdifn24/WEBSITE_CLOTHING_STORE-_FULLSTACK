// src/pages/admin/ChatManagement.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  User as UserIcon,
  MessageSquare,
  CheckCheck,
} from "lucide-react";
import { chatService } from "../../services/chat.service";
import type { ChatMessage, ChatRoomResponse } from "../../types/chat.type";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

// Helper format thời gian cực ngắn cho danh sách chat
const formatShortTime = (dateStr: string) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
};

export default function ChatManagement() {
  const [chatRooms, setChatRooms] = useState<ChatRoomResponse[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoomResponse | null>(
    null,
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");

  const stompClientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentOpenRoomIdRef = useRef<number | null>(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // FIX LỖI ESLINT: Gọi API chuẩn React 18+ với cleanup function
  useEffect(() => {
    let isMounted = true;

    chatService
      .getChatRooms()
      .then((data) => {
        if (isMounted) setChatRooms(data.content);
      })
      .catch(console.error);

    return () => {
      isMounted = false; // Ngăn chặn setState nếu component đã bị unmount
    };
  }, []);

  const handleSelectRoom = async (room: ChatRoomResponse) => {
    setSelectedRoom(room);
    currentOpenRoomIdRef.current = room.customerId;

    try {
      const history = await chatService.getHistory(room.customerId);
      setMessages(history);

      if (room.unreadCount > 0) {
        await chatService.markAsRead(room.customerId);
        setChatRooms((prevRooms) =>
          prevRooms.map((r) =>
            r.customerId === room.customerId ? { ...r, unreadCount: 0 } : r,
          ),
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Khởi tạo WebSocket (Chỉ chạy đúng 1 lần duy nhất)
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    const socketUrl =
      import.meta.env.VITE_API_URL.replace("/api", "") + "/ws-chat";

    const client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      connectHeaders: { Authorization: `Bearer ${token}` },
      debug: () => {},
      reconnectDelay: 5000,
      onConnect: () => {
        console.log("✅ WebSocket V2 Connected!");

        client.subscribe("/topic/admin/chat", (msg) => {
          const newMsg: ChatMessage = JSON.parse(msg.body);
          const activeRoomId = currentOpenRoomIdRef.current;

          if (activeRoomId === newMsg.customerId) {
            setMessages((prev) => {
              if (!prev.find((m) => m.id === newMsg.id)) {
                if (newMsg.senderRole === "CUSTOMER")
                  chatService.markAsRead(newMsg.customerId).catch(() => {});
                return [...prev, newMsg];
              }
              return prev;
            });
          }

          setChatRooms((prevRooms) => {
            const existingIndex = prevRooms.findIndex(
              (r) => r.customerId === newMsg.customerId,
            );
            const previewText =
              newMsg.senderRole === "ADMIN"
                ? "Bạn: " + newMsg.content
                : newMsg.content;
            const shouldAddUnread =
              newMsg.senderRole === "CUSTOMER" &&
              activeRoomId !== newMsg.customerId;

            if (existingIndex >= 0) {
              const roomToUpdate = prevRooms[existingIndex];
              const updatedRoom: ChatRoomResponse = {
                ...roomToUpdate,
                lastMessage: previewText,
                lastMessageTime: newMsg.timestamp,
                unreadCount: shouldAddUnread
                  ? roomToUpdate.unreadCount + 1
                  : roomToUpdate.unreadCount,
              };

              const newRooms = [...prevRooms];
              newRooms.splice(existingIndex, 1);
              newRooms.unshift(updatedRoom);
              return newRooms;
            } else {
              // FIX LỖI ESLINT: Gọi API trực tiếp, không phụ thuộc vào hàm bên ngoài
              chatService
                .getChatRooms()
                .then((data) => setChatRooms(data.content))
                .catch(console.error);
              return prevRooms;
            }
          });
        });
      },
      onStompError: (frame) => console.error("STOMP Error", frame),
    });

    client.activate();
    stompClientRef.current = client;

    return () => {
      client.deactivate();
      stompClientRef.current = null;
    };
  }, []); // Mảng dependency rỗng: Đảm bảo Socket chỉ tạo 1 lần không bao giờ bị re-render!

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !inputText.trim() ||
      !selectedRoom ||
      !stompClientRef.current?.connected
    )
      return;

    const payload = {
      customerId: selectedRoom.customerId,
      content: inputText,
    };

    stompClientRef.current.publish({
      destination: "/app/chat.admin",
      body: JSON.stringify(payload),
    });

    setInputText("");
  };

  return (
    <div className="h-[calc(100vh-120px)] flex bg-vercel-card border border-vercel-border rounded-lg overflow-hidden shadow-sm">
      {/* CỘT TRÁI: DANH SÁCH KHÁCH HÀNG */}
      <div className="w-1/3 border-r border-vercel-border flex flex-col bg-vercel-dark/30">
        <div className="p-4 border-b border-vercel-border bg-vercel-card flex justify-between items-center">
          <h2 className="font-bold text-vercel-text text-lg">Tin nhắn</h2>
          <div className="bg-vercel-dark px-2 py-1 rounded-md text-xs text-vercel-muted border border-vercel-border font-medium">
            {chatRooms.length} cuộc trò chuyện
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {chatRooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-vercel-muted opacity-50 p-6 text-center">
              <MessageSquare className="w-8 h-8 mb-2" />
              <p className="text-sm">Chưa có cuộc trò chuyện nào</p>
            </div>
          ) : (
            chatRooms.map((room) => {
              const isActive = selectedRoom?.customerId === room.customerId;
              const hasUnread = room.unreadCount > 0;

              return (
                <div
                  key={room.customerId}
                  onClick={() => handleSelectRoom(room)}
                  className={`flex items-center p-4 cursor-pointer border-b border-vercel-border/50 transition-all ${isActive ? "bg-vercel-hover border-l-4 border-l-vercel-text" : "hover:bg-vercel-hover/50 border-l-4 border-l-transparent"}`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-vercel-dark flex items-center justify-center mr-4 border border-vercel-border text-lg font-bold text-vercel-muted">
                      {room.customerName.charAt(0).toUpperCase()}
                    </div>
                    {/* Badge chấm xanh online */}
                    <div className="absolute bottom-0 right-3 w-3.5 h-3.5 bg-green-500 border-2 border-vercel-card rounded-full"></div>
                  </div>

                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-center mb-1">
                      <h4
                        className={`truncate text-sm ${hasUnread ? "font-bold text-white" : "font-medium text-vercel-text"}`}
                      >
                        {room.customerName}
                      </h4>
                      <span
                        className={`text-[10px] whitespace-nowrap ml-2 ${hasUnread ? "text-blue-400 font-bold" : "text-vercel-muted"}`}
                      >
                        {formatShortTime(room.lastMessageTime)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <p
                        className={`text-xs truncate pr-2 ${hasUnread ? "text-vercel-text font-medium" : "text-vercel-muted"}`}
                      >
                        {room.lastMessage}
                      </p>
                      {/* Badge đếm số tin nhắn chưa đọc màu đỏ */}
                      {hasUnread && (
                        <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-[10px] font-bold text-white shadow-sm flex-shrink-0">
                          {room.unreadCount > 99 ? "99+" : room.unreadCount}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* CỘT PHẢI: KHUNG CHAT */}
      <div className="w-2/3 flex flex-col bg-vercel-card">
        {!selectedRoom ? (
          <div className="flex-1 flex flex-col items-center justify-center text-vercel-muted bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-vercel-dark to-vercel-card">
            <div className="w-20 h-20 bg-vercel-dark rounded-full flex items-center justify-center border border-vercel-border mb-4 shadow-lg">
              <MessageSquare className="w-10 h-10 text-vercel-muted/50" />
            </div>
            <p className="font-medium text-vercel-text">Bắt đầu trò chuyện</p>
            <p className="text-sm mt-1">
              Chọn một khách hàng ở danh sách bên trái để phản hồi
            </p>
          </div>
        ) : (
          <>
            <div className="px-6 py-4 border-b border-vercel-border flex items-center justify-between bg-vercel-card shadow-sm z-10">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-vercel-dark flex items-center justify-center mr-3 border border-vercel-border">
                  <UserIcon className="w-5 h-5 text-vercel-text" />
                </div>
                <div>
                  <h3 className="font-bold text-vercel-text">
                    {selectedRoom.customerName}
                  </h3>
                  <p className="text-xs text-green-400 flex items-center mt-0.5">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span>{" "}
                    Đang hoạt động
                  </p>
                </div>
              </div>
              <div className="text-xs text-vercel-muted bg-vercel-dark px-3 py-1.5 rounded-md border border-vercel-border">
                {selectedRoom.customerEmail}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#0a0a0a]">
              {messages.map((msg, idx) => {
                const isAdmin = msg.senderRole === "ADMIN";
                const isConsecutive =
                  idx > 0 && messages[idx - 1].senderRole === msg.senderRole;

                return (
                  <div
                    key={idx}
                    className={`flex ${isAdmin ? "justify-end" : "justify-start"} ${isConsecutive ? "mt-1" : "mt-4"}`}
                  >
                    <div className="max-w-[70%] flex flex-col">
                      <div
                        className={`px-4 py-2.5 shadow-sm text-sm whitespace-pre-wrap leading-relaxed
                        ${
                          isAdmin
                            ? "bg-vercel-text text-vercel-dark rounded-2xl rounded-tr-sm"
                            : "bg-vercel-dark border border-vercel-border text-vercel-text rounded-2xl rounded-tl-sm"
                        }`}
                      >
                        {msg.content}
                      </div>
                      <div
                        className={`text-[10px] mt-1 flex items-center ${isAdmin ? "justify-end text-vercel-muted" : "justify-start text-vercel-muted/60"}`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {isAdmin && (
                          <CheckCheck className="w-3 h-3 ml-1 text-blue-400" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-vercel-card border-t border-vercel-border">
              <form
                onSubmit={handleSendMessage}
                className="flex items-end space-x-2 bg-vercel-dark p-1.5 pl-4 rounded-3xl border border-vercel-border focus-within:border-vercel-text transition-colors"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  className="flex-1 bg-transparent text-vercel-text focus:outline-none text-sm py-2"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="w-9 h-9 flex-shrink-0 rounded-full bg-vercel-text flex items-center justify-center disabled:opacity-30 disabled:bg-vercel-muted hover:bg-vercel-text/90 transition-colors"
                >
                  <Send className="w-4 h-4 text-vercel-dark ml-0.5" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
