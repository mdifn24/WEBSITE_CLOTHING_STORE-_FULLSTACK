// src/types/chat.type.ts

export interface ChatRoomResponse {
  customerId: number;
  customerName: string;
  customerEmail: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: number;
  senderRole: "ADMIN" | "CUSTOMER";
  content: string;
  isRead: boolean;
  timestamp: string;
  customerId: number;
}
