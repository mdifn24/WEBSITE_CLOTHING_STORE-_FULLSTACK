// src/types/contact.type.ts
export type ContactStatus = "PENDING" | "REPLIED";

export interface ContactImage {
  id: number;
  imageUrl: string;
}

export interface Contact {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  message: string;
  replyMessage?: string;
  status: ContactStatus;
  images: ContactImage[];
  createdAt: string;
  repliedAt?: string;
}
