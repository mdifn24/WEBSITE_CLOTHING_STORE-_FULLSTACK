// src/pages/admin/ContactManagement.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Mail,
  MailOpen,
  X,
  ChevronLeft,
  ChevronRight,
  Send,
  Paperclip,
} from "lucide-react";
import { contactService } from "../../services/contact.service";
import type { Contact, ContactStatus } from "../../types/contact.type";
import axios from "axios";

export default function ContactManagement() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Filters & Pagination
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContactStatus | "">("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Modal
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  const fetchContacts = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await contactService.getAll({
        keyword: keyword || undefined,
        status: statusFilter || undefined,
        page,
        size: 10,
      });
      setContacts(data.content);
      setTotalPages(data.totalPages);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải danh sách: " + err.response?.data?.message);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, statusFilter, page]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchContacts();
  };

  const openDetailModal = async (id: number) => {
    setIsModalOpen(true);
    setIsDetailLoading(true);
    setReplyMessage("");
    try {
      const data = await contactService.getById(id);
      setSelectedContact(data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        alert("Lỗi tải chi tiết: " + err.response?.data?.message);
      setIsModalOpen(false);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleReply = async () => {
    if (!selectedContact) return;
    if (!replyMessage.trim()) return alert("Vui lòng nhập nội dung trả lời!");

    try {
      setIsReplying(true);
      await contactService.reply(selectedContact.id, replyMessage);
      alert("Đã gửi email phản hồi thành công!");
      fetchContacts();
      setIsModalOpen(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) alert("Lỗi: " + err.response?.data?.message);
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-vercel-text">Contacts</h1>
          <p className="text-vercel-muted text-sm mt-1">
            Quản lý và phản hồi hộp thư khách hàng
          </p>
        </div>
      </div>

      <div className="bg-vercel-card border border-vercel-border rounded-lg p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearch} className="relative w-full md:w-1/3">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-vercel-muted" />
          </div>
          <input
            type="text"
            placeholder="Tìm tên, email, SĐT..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as ContactStatus | "");
            setPage(0);
          }}
          className="block w-full md:w-48 px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text sm:text-sm appearance-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="PENDING">Chưa trả lời</option>
          <option value="REPLIED">Đã trả lời</option>
        </select>
      </div>

      <div className="bg-vercel-card border border-vercel-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-vercel-dark border-b border-vercel-border text-vercel-muted">
              <tr>
                <th className="px-6 py-4 font-medium">Khách hàng</th>
                <th className="px-6 py-4 font-medium">Nội dung ngắn</th>
                <th className="px-6 py-4 font-medium">Đính kèm</th>
                <th className="px-6 py-4 font-medium">Ngày gửi</th>
                <th className="px-6 py-4 font-medium">Trạng thái</th>
                <th className="px-6 py-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vercel-border">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : contacts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-vercel-muted"
                  >
                    Không có thư liên hệ nào.
                  </td>
                </tr>
              ) : (
                contacts.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-vercel-hover/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-vercel-text">
                        {item.fullName}
                      </div>
                      <div className="text-xs text-vercel-muted mt-0.5">
                        {item.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-vercel-text line-clamp-2 max-w-xs">
                        {item.message}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {item.images && item.images.length > 0 ? (
                        <span className="flex items-center text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded w-max">
                          <Paperclip className="w-3 h-3 mr-1" />{" "}
                          {item.images.length} ảnh
                        </span>
                      ) : (
                        <span className="text-vercel-muted text-xs">
                          Không có
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-vercel-muted">
                      {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-4">
                      {item.status === "REPLIED" ? (
                        <span className="px-2.5 py-1 rounded border border-green-500/20 bg-green-500/10 text-green-400 text-xs font-medium">
                          Đã trả lời
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded border border-orange-500/20 bg-orange-500/10 text-orange-400 text-xs font-medium">
                          Chờ xử lý
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openDetailModal(item.id)}
                        className="text-vercel-text hover:text-blue-400 bg-vercel-dark border border-vercel-border px-3 py-1.5 rounded transition-colors flex items-center ml-auto"
                      >
                        {item.status === "REPLIED" ? (
                          <MailOpen className="w-4 h-4 mr-1.5" />
                        ) : (
                          <Mail className="w-4 h-4 mr-1.5" />
                        )}
                        {item.status === "REPLIED" ? "Xem" : "Trả lời"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-2 border border-vercel-border rounded bg-vercel-card text-vercel-muted hover:text-vercel-text disabled:opacity-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-vercel-muted px-2">
            Trang {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-2 border border-vercel-border rounded bg-vercel-card text-vercel-muted hover:text-vercel-text disabled:opacity-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* MODAL CHI TIẾT & TRẢ LỜI */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-vercel-card border border-vercel-border rounded-xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-vercel-border">
              <h3 className="text-lg font-bold text-vercel-text flex items-center">
                <Mail className="w-5 h-5 mr-2 text-vercel-muted" /> Chi tiết
                liên hệ
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-vercel-muted hover:text-vercel-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {isDetailLoading || !selectedContact ? (
                <div className="text-center text-vercel-muted py-10">
                  Đang tải dữ liệu...
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 text-sm bg-vercel-dark p-4 rounded-lg border border-vercel-border">
                    <div>
                      <p className="text-vercel-muted mb-1">Họ tên:</p>
                      <p className="text-vercel-text font-medium">
                        {selectedContact.fullName}
                      </p>
                    </div>
                    <div>
                      <p className="text-vercel-muted mb-1">Email:</p>
                      <p className="text-vercel-text font-medium">
                        {selectedContact.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-vercel-muted mb-1">Số điện thoại:</p>
                      <p className="text-vercel-text font-medium">
                        {selectedContact.phone || "Không có"}
                      </p>
                    </div>
                    <div>
                      <p className="text-vercel-muted mb-1">Ngày gửi:</p>
                      <p className="text-vercel-text font-medium">
                        {new Date(selectedContact.createdAt).toLocaleString(
                          "vi-VN",
                        )}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-vercel-text mb-2">
                      Nội dung phản hồi:
                    </h4>
                    <div className="p-4 bg-vercel-dark border border-vercel-border rounded-lg text-vercel-text text-sm whitespace-pre-wrap leading-relaxed">
                      {selectedContact.message}
                    </div>
                  </div>

                  {selectedContact.images &&
                    selectedContact.images.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-vercel-text mb-2 flex items-center">
                          <Paperclip className="w-4 h-4 mr-1" /> Ảnh đính kèm:
                        </h4>
                        <div className="flex gap-4">
                          {selectedContact.images.map((img) => (
                            <a
                              key={img.id}
                              href={img.imageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="block border border-vercel-border rounded overflow-hidden hover:border-vercel-text transition-colors"
                            >
                              <img
                                src={img.imageUrl}
                                alt="Đính kèm"
                                className="w-24 h-24 object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className="border-t border-vercel-border pt-6">
                    <h4 className="font-semibold text-vercel-text mb-3 flex items-center">
                      <Send className="w-4 h-4 mr-2 text-vercel-muted" />
                      {selectedContact.status === "REPLIED"
                        ? "Nội dung Admin đã trả lời:"
                        : "Soạn câu trả lời (Gửi qua Email):"}
                    </h4>

                    {selectedContact.status === "REPLIED" ? (
                      <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm whitespace-pre-wrap">
                        {selectedContact.replyMessage}
                        <p className="text-xs text-green-400/60 mt-2 italic">
                          Đã gửi lúc:{" "}
                          {new Date(selectedContact.repliedAt!).toLocaleString(
                            "vi-VN",
                          )}
                        </p>
                      </div>
                    ) : (
                      <textarea
                        rows={5}
                        value={replyMessage}
                        onChange={(e) => setReplyMessage(e.target.value)}
                        placeholder="Chào bạn, cảm ơn bạn đã liên hệ..."
                        className="w-full px-3 py-2 border border-vercel-border rounded-md bg-vercel-dark text-vercel-text focus:outline-none focus:border-vercel-text resize-none text-sm"
                      />
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="p-6 border-t border-vercel-border flex justify-end space-x-3 bg-vercel-card rounded-b-xl">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border border-vercel-border rounded-md text-vercel-text hover:bg-vercel-hover transition-colors text-sm font-medium"
              >
                Đóng
              </button>
              {selectedContact?.status === "PENDING" && (
                <button
                  onClick={handleReply}
                  disabled={isReplying}
                  className="flex items-center px-4 py-2 bg-vercel-text text-vercel-dark rounded-md font-bold hover:bg-vercel-text/90 disabled:opacity-50 transition-colors text-sm"
                >
                  <Send className="w-4 h-4 mr-2" />{" "}
                  {isReplying ? "Đang gửi..." : "GỬI TRẢ LỜI"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
