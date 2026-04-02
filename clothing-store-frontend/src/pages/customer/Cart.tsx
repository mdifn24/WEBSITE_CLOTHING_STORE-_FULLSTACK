// src/pages/customer/Cart.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Tag,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"; // Đã xóa MapPin
import { cartService } from "../../services/cart.service";
import { profileService } from "../../services/profile.service";
import { voucherService } from "../../services/voucher.service";
import { orderService } from "../../services/order.service";
import type { CartResponse } from "../../types/cart.type";
import type { Address } from "../../types/profile.type";
import type { Order } from "../../types/order.type"; // Import thêm Type
import { AxiosError } from "axios";

export default function Cart() {
  const navigate = useNavigate();
  const token = localStorage.getItem("accessToken");
  const isLogged = !!token;

  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    shippingAddress: "",
    note: "",
    paymentMethod: "COD" as "COD" | "VNPAY",
    voucherCode: "",
  });

  const [discountAmount, setDiscountAmount] = useState(0);
  const [voucherError, setVoucherError] = useState("");
  const [voucherSuccess, setVoucherSuccess] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const data = await cartService.getCart();
      setCart(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchAddresses = useCallback(async () => {
    if (!isLogged) return;
    try {
      const data = await profileService.getAddresses();
      setAddresses(data);
      const defaultAddr = data.find((a) => a.default || a.isDefault) || data[0];
      if (defaultAddr) {
        setForm((prev) => ({
          ...prev,
          customerName: defaultAddr.receiverName,
          customerPhone: defaultAddr.phone,
          shippingAddress: defaultAddr.fullAddress,
        }));
      }
    } catch (error) {
      console.error(error);
    }
  }, [isLogged]);

  useEffect(() => {
    fetchCart();
    fetchAddresses();
  }, [fetchCart, fetchAddresses]);

  const handleUpdateQuantity = async (
    itemId: number,
    currentQty: number,
    change: number,
  ) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    setIsProcessing(true);
    try {
      await cartService.updateQuantity(itemId, newQty);
      await fetchCart();
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      alert(error.response?.data?.message || "Lỗi cập nhật số lượng");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (!window.confirm("Bỏ sản phẩm này khỏi giỏ hàng?")) return;
    setIsProcessing(true);
    try {
      await cartService.removeItem(itemId);
      await fetchCart();
      if (cart?.items.length === 1) {
        setDiscountAmount(0);
        setVoucherSuccess(false);
        setForm((p) => ({ ...p, voucherCode: "" }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm("Làm sạch giỏ hàng?")) return;
    setIsProcessing(true);
    try {
      await cartService.clearCart();
      await fetchCart();
      setDiscountAmount(0);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyVoucher = async () => {
    setVoucherError("");
    setVoucherSuccess(false);
    if (!form.voucherCode.trim()) return;
    if (!cart?.cartTotal) return;

    try {
      setIsProcessing(true);
      const discount = await voucherService.checkVoucher(
        form.voucherCode,
        cart.cartTotal,
      );
      setDiscountAmount(discount);
      setVoucherSuccess(true);
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      setVoucherError(error.response?.data?.message || "Mã không hợp lệ");
      setDiscountAmount(0);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const payload = {
        ...form,
        voucherCode: voucherSuccess ? form.voucherCode : null,
      };
      const response = await orderService.checkout(payload);

      if (form.paymentMethod === "VNPAY") {
        // Ép kiểu chuẩn thay vì dùng any
        window.location.href = response.data as string;
      } else {
        const orderData = response.data as Order;
        navigate(`/payment-result?status=success&orderCode=${orderData.code}`);
      }
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      alert(error.response?.data?.message || "Lỗi đặt hàng. Vui lòng thử lại!");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading)
    return (
      <div className="text-vercel-muted p-10 text-center">
        Đang tải giỏ hàng...
      </div>
    );

  const isEmpty = !cart || cart.items.length === 0;
  const cartTotal = cart?.cartTotal || 0;
  const finalAmount = Math.max(0, cartTotal - discountAmount);

  if (isEmpty) {
    return (
      <div className="py-20 text-center flex flex-col items-center">
        <div className="w-24 h-24 bg-vercel-card border border-vercel-border rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-vercel-muted" />
        </div>
        <h2 className="text-2xl font-bold text-vercel-text mb-2">
          Giỏ hàng của bạn đang trống
        </h2>
        <p className="text-vercel-muted mb-8 max-w-md">
          Hãy khám phá các sản phẩm tuyệt vời của TRILUX và thêm vào giỏ hàng
          ngay nhé!
        </p>
        <Link
          to="/products"
          className="px-8 py-3 bg-vercel-text text-vercel-dark font-bold rounded-full hover:bg-white transition-colors"
        >
          Mua sắm ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8">
      <h1 className="text-3xl font-black text-vercel-text mb-8">
        Giỏ hàng của bạn
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-vercel-card border border-vercel-border rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-vercel-border">
              <h2 className="font-bold text-vercel-text">
                Sản phẩm ({cart.items.length})
              </h2>
              <button
                onClick={handleClearCart}
                disabled={isProcessing}
                className="text-sm text-red-400 hover:text-red-300 font-medium"
              >
                Xóa tất cả
              </button>
            </div>

            <div className="space-y-6">
              {cart.items.map((item) => (
                <div key={item.cartItemId} className="flex gap-4">
                  <div className="w-24 h-32 bg-vercel-dark border border-vercel-border rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={item.imageUrl || "https://placehold.co/100x120"}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-vercel-text text-sm hover:text-blue-400 transition-colors">
                          <Link to={`/products/${item.productVariantId}`}>
                            {item.productName}
                          </Link>
                        </h3>
                        <button
                          onClick={() => handleRemoveItem(item.cartItemId)}
                          disabled={isProcessing}
                          className="text-vercel-muted hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-vercel-muted mt-1">
                        Màu: {item.color} | Size: {item.size}
                      </p>
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      <div>
                        {item.discountedPrice < item.originalPrice ? (
                          <>
                            <p className="text-red-400 font-bold">
                              {item.discountedPrice.toLocaleString("vi-VN")} ₫
                            </p>
                            <p className="text-xs text-vercel-muted line-through">
                              {item.originalPrice.toLocaleString("vi-VN")} ₫
                            </p>
                          </>
                        ) : (
                          <p className="text-vercel-text font-bold">
                            {item.originalPrice.toLocaleString("vi-VN")} ₫
                          </p>
                        )}
                      </div>

                      <div className="flex items-center bg-vercel-dark border border-vercel-border rounded-lg">
                        <button
                          onClick={() =>
                            handleUpdateQuantity(
                              item.cartItemId,
                              item.quantity,
                              -1,
                            )
                          }
                          disabled={isProcessing || item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center text-vercel-muted hover:text-vercel-text disabled:opacity-50"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <div className="w-8 h-8 flex items-center justify-center text-xs font-bold text-vercel-text">
                          {item.quantity}
                        </div>
                        <button
                          onClick={() =>
                            handleUpdateQuantity(
                              item.cartItemId,
                              item.quantity,
                              1,
                            )
                          }
                          disabled={isProcessing || item.quantity >= item.stock}
                          className="w-8 h-8 flex items-center justify-center text-vercel-muted hover:text-vercel-text disabled:opacity-50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <form
            onSubmit={handleCheckout}
            className="bg-vercel-card border border-vercel-border rounded-2xl p-6 sticky top-24"
          >
            <h2 className="font-bold text-vercel-text text-lg mb-6 border-b border-vercel-border pb-4">
              Thông tin thanh toán
            </h2>

            <div className="space-y-4 mb-6">
              {!isLogged && (
                <div className="text-xs text-yellow-500 bg-yellow-500/10 p-2 rounded border border-yellow-500/20 mb-2">
                  Bạn đang đặt hàng với tư cách Khách vãng lai.
                </div>
              )}

              {isLogged && addresses.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-vercel-text mb-1">
                    Chọn địa chỉ đã lưu
                  </label>
                  <select
                    className="w-full bg-vercel-dark border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none"
                    onChange={(e) => {
                      const addr = addresses.find(
                        (a) => a.id.toString() === e.target.value,
                      );
                      if (addr)
                        setForm((p) => ({
                          ...p,
                          customerName: addr.receiverName,
                          customerPhone: addr.phone,
                          shippingAddress: addr.fullAddress,
                        }));
                    }}
                  >
                    <option value="">-- Chọn địa chỉ --</option>
                    {addresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.receiverName} - {a.fullAddress}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <input
                required
                type="text"
                placeholder="Họ và tên người nhận *"
                value={form.customerName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, customerName: e.target.value }))
                }
                className="w-full bg-vercel-dark border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text"
              />
              <input
                required
                type="text"
                placeholder="Số điện thoại *"
                value={form.customerPhone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, customerPhone: e.target.value }))
                }
                className="w-full bg-vercel-dark border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text"
              />
              <input
                type="email"
                placeholder="Email (Nhận hóa đơn)"
                value={form.customerEmail}
                onChange={(e) =>
                  setForm((p) => ({ ...p, customerEmail: e.target.value }))
                }
                className="w-full bg-vercel-dark border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text"
              />
              <textarea
                required
                placeholder="Địa chỉ giao hàng chi tiết *"
                value={form.shippingAddress}
                onChange={(e) =>
                  setForm((p) => ({ ...p, shippingAddress: e.target.value }))
                }
                className="w-full bg-vercel-dark border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text min-h-[80px] resize-none"
              ></textarea>
              <textarea
                placeholder="Ghi chú đơn hàng"
                value={form.note}
                onChange={(e) =>
                  setForm((p) => ({ ...p, note: e.target.value }))
                }
                className="w-full bg-vercel-dark border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text resize-none"
              ></textarea>
            </div>

            <div className="mb-6 pb-6 border-b border-vercel-border">
              {isLogged ? (
                <div>
                  {/* Đã xóa class block để tránh xung đột với flex */}
                  <label className="text-xs font-medium text-vercel-text mb-2 flex items-center">
                    <Tag className="w-3 h-3 mr-1" /> Mã giảm giá
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Nhập mã..."
                      disabled={voucherSuccess || isProcessing}
                      value={form.voucherCode}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          voucherCode: e.target.value.toUpperCase(),
                        }))
                      }
                      className="flex-1 bg-vercel-dark border border-vercel-border rounded-lg px-3 py-2 text-sm text-vercel-text focus:outline-none focus:border-vercel-text disabled:opacity-50"
                    />
                    {voucherSuccess ? (
                      <button
                        type="button"
                        onClick={() => {
                          setVoucherSuccess(false);
                          setDiscountAmount(0);
                          setForm((p) => ({ ...p, voucherCode: "" }));
                        }}
                        className="px-4 py-2 bg-red-500/10 text-red-400 font-medium rounded-lg text-sm hover:bg-red-500/20"
                      >
                        Hủy
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyVoucher}
                        disabled={!form.voucherCode || isProcessing}
                        className="px-4 py-2 bg-vercel-dark border border-vercel-border text-vercel-text font-medium rounded-lg text-sm hover:bg-vercel-hover disabled:opacity-50"
                      >
                        Áp dụng
                      </button>
                    )}
                  </div>
                  {voucherError && (
                    <p className="text-xs text-red-400 mt-2 flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {voucherError}
                    </p>
                  )}
                  {voucherSuccess && (
                    <p className="text-xs text-green-400 mt-2 flex items-center">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Đã giảm {discountAmount.toLocaleString("vi-VN")}đ
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-xs text-vercel-muted italic">
                  Đăng nhập để sử dụng mã giảm giá.
                </div>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-xs font-medium text-vercel-text mb-2">
                Phương thức thanh toán
              </label>
              <div className="space-y-2">
                <label
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${form.paymentMethod === "COD" ? "border-vercel-text bg-vercel-hover" : "border-vercel-border bg-vercel-dark"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={form.paymentMethod === "COD"}
                    onChange={() =>
                      setForm((p) => ({ ...p, paymentMethod: "COD" }))
                    }
                    className="mr-3"
                  />
                  <span className="text-sm font-medium">
                    Thanh toán khi nhận hàng (COD)
                  </span>
                </label>
                <label
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${form.paymentMethod === "VNPAY" ? "border-blue-400 bg-blue-500/10" : "border-vercel-border bg-vercel-dark"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="VNPAY"
                    checked={form.paymentMethod === "VNPAY"}
                    onChange={() =>
                      setForm((p) => ({ ...p, paymentMethod: "VNPAY" }))
                    }
                    className="mr-3"
                  />
                  <span className="text-sm font-medium">VNPAY</span>
                </label>
              </div>
            </div>

            <div className="space-y-2 mb-6 text-sm">
              <div className="flex justify-between text-vercel-muted">
                <span>Tạm tính</span>
                <span>{cartTotal.toLocaleString("vi-VN")} ₫</span>
              </div>
              <div className="flex justify-between text-vercel-muted">
                <span>Phí vận chuyển</span>
                <span>Miễn phí</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-400 font-medium">
                  <span>Giảm giá Voucher</span>
                  <span>-{discountAmount.toLocaleString("vi-VN")} ₫</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-black text-vercel-text pt-4 border-t border-vercel-border mt-2">
                <span>Tổng cộng</span>
                <span className="text-red-500">
                  {finalAmount.toLocaleString("vi-VN")} ₫
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 bg-vercel-text text-vercel-dark font-bold rounded-xl hover:bg-white transition-colors flex items-center justify-center disabled:opacity-50"
            >
              {isProcessing ? (
                "Đang xử lý..."
              ) : (
                <>
                  {form.paymentMethod === "VNPAY"
                    ? "Thanh toán qua VNPay"
                    : "Đặt hàng ngay"}{" "}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
