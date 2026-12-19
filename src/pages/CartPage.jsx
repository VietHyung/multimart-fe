import React from 'react';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';

const FREE_SHIP_THRESHOLD = 500000;

/**
 * Trang Giỏ Hàng riêng biệt: Quản lý số lượng sản phẩm trước khi chuyển sang trang Checkout.
 */
export const CartPage = ({
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onBackToShopping,
}) => {
  const items = cart?.items || [];
  const itemsSubtotal = items.reduce(
    (sum, it) => sum + Number(it.unitPrice) * Number(it.quantity),
    0
  );
  const totalQty = items.reduce((sum, it) => sum + Number(it.quantity), 0);

  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  return (
    <div className="space-y-6">
      {/* Header + Step bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">Giỏ Hàng Của Tôi</h1>
            <p className="text-xs text-slate-500">
              Kiểm tra sản phẩm và số lượng trước khi sang bước chọn địa chỉ & thanh toán
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white">1. Giỏ hàng</span>
          <span className="text-slate-300">→</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500">2. Địa chỉ & Thanh toán</span>
          <span className="text-slate-300">→</span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500">3. Hoàn tất</span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 shadow-xs space-y-4">
          <ShoppingCart className="w-14 h-14 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-800">Giỏ hàng của bạn đang trống</h2>
            <p className="text-xs text-slate-500">Hãy khám phá thêm các sản phẩm công nghệ hấp dẫn trên sàn nhé!</p>
          </div>
          <button
            type="button"
            onClick={onBackToShopping}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all">
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại mua sắm</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Danh sách món hàng */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-800">
                Sản phẩm đã chọn ({items.length} loại • {totalQty} món)
              </h2>
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-semibold text-red-600 hover:underline flex items-center space-x-1">
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa toàn bộ</span>
              </button>
            </div>

            <div className="space-y-3">
              {items.map((it) => (
                <div
                  key={it.productId}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4 min-w-0 flex-1">
                    <img
                      src={it.imageUrl || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200&q=80'}
                      alt={it.productName}
                      className="w-20 h-20 rounded-2xl object-cover bg-white border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-bold text-slate-900 truncate">{it.productName}</p>
                      <p className="text-xs text-indigo-600 font-bold">{formatVND(it.unitPrice)} / sản phẩm</p>
                      <p className="text-[11px] text-slate-500">Kho còn: {it.availableStock}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="flex items-center space-x-1.5 bg-white p-1 rounded-xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(it.productId, it.quantity - 1)}
                        className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-700">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-extrabold">{it.quantity}</span>
                      <button
                        type="button"
                        disabled={it.quantity >= it.availableStock}
                        onClick={() => onUpdateQty(it.productId, it.quantity + 1)}
                        className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-40">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[110px]">
                      <p className="text-sm font-black text-slate-900">
                        {formatVND(Number(it.unitPrice) * Number(it.quantity))}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(it.productId)}
                      title="Xóa khỏi giỏ"
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cột phải: Tóm tắt & Nút chuyển sang Checkout */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5 lg:sticky lg:top-24">
            <h2 className="text-base font-extrabold text-slate-900 pb-3 border-b border-slate-100">
              Tạm Tính Giỏ Hàng
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Tổng số lượng:</span>
                <span className="font-bold text-slate-900">{totalQty} sản phẩm</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính tiền hàng:</span>
                <span className="font-bold text-slate-900">{formatVND(itemsSubtotal)}</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  {itemsSubtotal >= FREE_SHIP_THRESHOLD
                    ? 'Đơn hàng đủ điều kiện Miễn phí vận chuyển (từ 500.000đ).'
                    : `Mua thêm ${formatVND(FREE_SHIP_THRESHOLD - itemsSubtotal)} để được Miễn phí vận chuyển.`}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-700">Tạm tính:</span>
              <span className="text-2xl font-black text-red-600">{formatVND(itemsSubtotal)}</span>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-orange-500/20 transition-all">
                <span>TIẾN HÀNH THANH TOÁN</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onBackToShopping}
                className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tiếp tục mua sắm</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
