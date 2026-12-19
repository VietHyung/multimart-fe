import React, { useState } from 'react';
import {
  PackageCheck, ShoppingBag, CreditCard, ShieldCheck, RefreshCw,
  ArrowLeft, Eye, XCircle, Truck
} from 'lucide-react';

const STATUS_FILTERS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PENDING', label: 'Chờ thanh toán' },
  { id: 'CONFIRMED', label: 'Đã xác nhận' },
  { id: 'SHIPPING', label: 'Đang giao' },
  { id: 'COMPLETED', label: 'Hoàn tất' },
  { id: 'CANCELLED', label: 'Đã hủy' },
];

/**
 * Trang Lịch Sử Đơn Hàng riêng biệt:
 * Xem danh sách Đơn hàng thường & Đơn Flash Sale, lọc theo trạng thái và bấm vào xem trang Chi tiết từng đơn.
 */
export const OrdersPage = ({
  orders = [],
  regularOrders = [],
  loading,
  regularLoading,
  onSelectRegularOrder,
  onSelectFlashSaleOrder,
  onPayOrder,
  onPayRegularOrder,
  onCancelRegularOrder,
  isPaying,
  onRefresh,
  onGoToFlashSale,
  onBackToShopping,
}) => {
  const [activeTab, setActiveTab] = useState('regular');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN');
    } catch (e) {
      return dateStr;
    }
  };

  const renderOrderBadge = (status) => {
    const map = {
      PENDING: { cls: 'bg-amber-100 text-amber-800 border-amber-300', label: '⏳ CHỜ THANH TOÁN' },
      CONFIRMED: { cls: 'bg-indigo-100 text-indigo-800 border-indigo-300', label: '📦 ĐÃ XÁC NHẬN' },
      SHIPPING: { cls: 'bg-blue-100 text-blue-800 border-blue-300', label: '🚚 ĐANG GIAO HÀNG' },
      PARTIALLY_DELIVERED: { cls: 'bg-teal-100 text-teal-800 border-teal-300', label: '📬 GIAO MỘT PHẦN' },
      COMPLETED: { cls: 'bg-emerald-100 text-emerald-800 border-emerald-300', label: '✅ HOÀN TẤT' },
      CANCELLED: { cls: 'bg-red-100 text-red-800 border-red-300', label: '❌ ĐÃ HỦY' },
    };
    const cfg = map[status] || map.PENDING;
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${cfg.cls}`}>
        {cfg.label}
      </span>
    );
  };

  const filteredRegularOrders = regularOrders.filter(
    (o) => statusFilter === 'ALL' || o.status === statusFilter
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onBackToShopping}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-900">Lịch Sử Đơn Hàng</h1>
            <p className="text-xs text-slate-500">
              Tra cứu toàn bộ đơn hàng thường, đơn Flash Sale và mở chi tiết từng đơn
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center space-x-1.5 self-start sm:self-center">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Tabs: Regular vs Flash Sale */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex space-x-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('regular')}
          className={`flex-1 py-2.5 rounded-xl transition-all ${
            activeTab === 'regular' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}>
          Đơn Hàng Thường ({regularOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('flashsale')}
          className={`flex-1 py-2.5 rounded-xl transition-all ${
            activeTab === 'flashsale' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
          }`}>
          Đơn Flash Sale ({orders.length})
        </button>
      </div>

      {activeTab === 'regular' ? (
        <div className="space-y-4">
          {/* Filter Chips */}
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  statusFilter === f.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}>
                {f.label}
              </button>
            ))}
          </div>

          {regularLoading ? (
            <div className="bg-white rounded-3xl p-12 text-center text-xs text-slate-500 border border-slate-200">
              Đang tải danh sách đơn hàng...
            </div>
          ) : filteredRegularOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-14 text-center space-y-3 border border-slate-200">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">Không tìm thấy đơn hàng nào khớp bộ lọc</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRegularOrders.map((order) => {
                const canCancelOrder =
                  order.status !== 'CANCELLED' &&
                  order.status !== 'COMPLETED' &&
                  (order.shipments || [])
                    .filter((s) => s.status !== 'CANCELLED')
                    .every((s) => s.status === 'PENDING_PACKING' || s.status === 'AWAITING_PAYMENT');

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:border-indigo-200 transition-colors space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">{order.orderCode}</span>
                        {renderOrderBadge(order.status)}
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {order.paymentMethod} • {order.paymentStatus}
                        </span>
                        {order.voucherCode && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 border border-indigo-200 text-indigo-700">
                            🎟 {order.voucherCode} (-{formatVND(order.voucherDiscount)})
                          </span>
                        )}
                        {Number(order.pointsUsed) > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 border border-amber-200 text-amber-800">
                            ⭐ -{order.pointsUsed} điểm (-{formatVND(order.pointsDiscount)})
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500">{formatDate(order.createdAt)}</span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                      <div className="space-y-1 text-slate-600">
                        <p className="flex items-center space-x-1.5 font-semibold text-slate-800">
                          <Truck className="w-4 h-4 text-indigo-600" />
                          <span>
                            {(order.shipments || []).length} kiện giao • {(order.items || []).length} loại sản phẩm
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500 truncate max-w-xl">
                          {(order.items || []).map((it) => `${it.productName} (x${it.quantity})`).join(', ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end shrink-0">
                        <span className="text-base font-black text-red-600 mr-2">{formatVND(order.totalAmount)}</span>

                        {order.status === 'PENDING' && order.paymentStatus === 'UNPAID' && (
                          <button
                            type="button"
                            onClick={() => onPayRegularOrder(order)}
                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1">
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Thanh Toán QR</span>
                          </button>
                        )}

                        {canCancelOrder && (
                          <button
                            type="button"
                            onClick={() => onCancelRegularOrder(order.id)}
                            className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs border border-red-200 flex items-center space-x-1">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Hủy đơn</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectRegularOrder(order.id)}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center space-x-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem chi tiết</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : loading ? (
        <div className="bg-white rounded-3xl p-12 text-center text-xs text-slate-500 border border-slate-200">
          Đang tải danh sách đơn Flash Sale...
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 space-y-3">
          <PackageCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Bạn chưa đặt đơn hàng Flash Sale nào</p>
          <button
            type="button"
            onClick={onGoToFlashSale}
            className="text-xs text-red-600 font-bold hover:underline">
            Săn deal ngay bây giờ →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const orderIdentifier = order.orderId || order.id;
            return (
              <div
                key={orderIdentifier}
                className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-black text-slate-900 text-sm">FS #{orderIdentifier}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        order.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : order.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-red-100 text-red-800 border-red-300'
                      }`}>
                      {order.status === 'PENDING'
                        ? '⏳ CHỜ THANH TOÁN (15P)'
                        : order.status === 'CONFIRMED'
                        ? '✅ ĐÃ THANH TOÁN'
                        : '❌ ĐÃ HỦY (QUÁ HẠN)'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    {order.productName || `Sản phẩm Flash Sale #${order.productId}`}
                  </p>
                  <div className="text-[11px] text-slate-500 flex items-center space-x-3">
                    <span>Số lượng: <strong>{order.quantity}</strong></span>
                    <span>Tổng: <strong className="text-red-600 font-bold">{formatVND(order.totalPrice)}</strong></span>
                    <span>Thời gian: {formatDate(order.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center">
                  {order.status === 'PENDING' ? (
                    <button
                      type="button"
                      onClick={() => onPayOrder(orderIdentifier)}
                      disabled={isPaying}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1.5">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Thanh Toán Ngay</span>
                    </button>
                  ) : order.status === 'CONFIRMED' ? (
                    <span className="text-xs text-emerald-600 font-bold flex items-center space-x-1 mr-1">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Thành Công</span>
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => onSelectFlashSaleOrder(order)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center space-x-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Chi tiết</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
