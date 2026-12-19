import React from 'react';
import { CheckCircle2, FileText, Home, Sparkles, ShieldCheck, Receipt, Package } from 'lucide-react';

/**
 * Trang Xác Nhận Đặt Hàng / Thanh Toán Thành Công:
 * Hiển thị mã đơn hàng, thông tin thanh toán/điểm thưởng và nút chuyển sang Chi tiết đơn hàng hoặc Trang chủ.
 */
export const OrderSuccessPage = ({
  info, // { mode: 'PAID' | 'COD', orderType, orderId, orderCode, amount, paymentMethod, transactionCode, pointsEarned, shipmentCount }
  onViewOrderDetail,
  onBackToHome,
}) => {
  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  if (!info) {
    return (
      <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 shadow-xs space-y-4">
        <Package className="w-14 h-14 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Không tìm thấy thông tin xác nhận đơn hàng</h2>
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
          <Home className="w-4 h-4" />
          <span>Quay Lại Trang Chủ</span>
        </button>
      </div>
    );
  }

  const isPaid = info.mode === 'PAID';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Step Header */}
      <div className="flex flex-wrap items-center justify-center gap-2 bg-white p-4 rounded-3xl border border-slate-200 shadow-xs text-xs font-bold">
        <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700">1. Giỏ hàng</span>
        <span className="text-slate-300">→</span>
        <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700">2. Checkout</span>
        <span className="text-slate-300">→</span>
        <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700">
          3. {isPaid ? 'Thanh toán QR' : 'Đặt đơn COD'}
        </span>
        <span className="text-slate-300">→</span>
        <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white">4. Hoàn tất</span>
      </div>

      {/* Main Success Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            {isPaid ? 'Thanh Toán Thành Công!' : 'Đặt Hàng Thành Công!'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {isPaid
              ? 'Giao dịch của bạn đã được xác nhận. Đơn hàng đang được chuẩn bị để bàn giao cho đơn vị vận chuyển.'
              : 'Đơn hàng COD của bạn đã được ghi nhận và giữ tồn kho. Vui lòng thanh toán khi nhận hàng.'}
          </p>
        </div>

        {/* Order Code Spotlight */}
        <div className="inline-flex flex-col items-center px-6 py-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            Mã Đơn Hàng Của Bạn
          </span>
          <span className="text-xl sm:text-2xl font-mono font-black text-indigo-950 tracking-wide">
            {info.orderCode}
          </span>
        </div>

        {/* Summary Details */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-xs space-y-2.5 text-left max-w-lg mx-auto">
          <div className="flex items-center space-x-1.5 font-bold text-slate-700 pb-2 border-b border-slate-200">
            <Receipt className="w-4 h-4 text-emerald-600" />
            <span>Thông Tin Giao Dịch & Đơn Hàng</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Phương thức thanh toán:</span>
            <span className="font-bold text-slate-900">{info.paymentMethod}</span>
          </div>

          {info.transactionCode && (
            <div className="flex justify-between">
              <span className="text-slate-500">Mã giao dịch:</span>
              <span className="font-mono font-bold text-slate-800">{info.transactionCode}</span>
            </div>
          )}

          {info.shipmentCount > 0 && (
            <div className="flex justify-between">
              <span className="text-slate-500">Số kiện giao hàng:</span>
              <span className="font-bold text-slate-900">{info.shipmentCount} kiện</span>
            </div>
          )}

          <div className="flex justify-between items-baseline pt-2 border-t border-slate-200">
            <span className="font-bold text-slate-700">
              {isPaid ? 'Số tiền đã thanh toán:' : 'Tổng tiền đơn hàng:'}
            </span>
            <span className="text-lg font-black text-red-600">{formatVND(info.amount)}</span>
          </div>

          {Number(info.pointsEarned) > 0 && (
            <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold flex items-center justify-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Bạn vừa nhận được +{info.pointsEarned} điểm thưởng tích lũy!</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-lg mx-auto pt-2">
          <button
            type="button"
            onClick={onViewOrderDetail}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/20 transition-all">
            <FileText className="w-4 h-4" />
            <span>Xem Chi Tiết Đơn Hàng</span>
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition-colors">
            <Home className="w-4 h-4" />
            <span>Quay Lại Trang Chủ</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 flex items-center justify-center space-x-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Bạn luôn có thể theo dõi trạng thái vận chuyển trong mục Đơn Hàng Của Tôi</span>
        </p>
      </div>
    </div>
  );
};
