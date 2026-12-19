import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, Truck, CreditCard, XCircle, Receipt, MapPin,
  Package, RefreshCw, ShieldCheck, Ticket, Award
} from 'lucide-react';
import { regularOrderApi } from '../services/api';
import { OrderTimelineStepper } from '../components/OrderTimelineStepper';

const SHIPMENT_STEPS = [
  { key: 'PENDING_PACKING', label: 'Chờ đóng gói' },
  { key: 'READY_TO_SHIP', label: 'Chờ lấy hàng' },
  { key: 'IN_TRANSIT', label: 'Đang giao' },
  { key: 'DELIVERED', label: 'Đã giao' },
];

/**
 * Trang Chi Tiết Đơn Hàng riêng biệt:
 * Hiển thị đầy đủ chi tiết tài chính, từng kiện Multi-Shipment, tiến trình giao vận và thao tác hủy/thanh toán.
 */
export const OrderDetailPage = ({
  orderId,
  flashSaleOrder = null,
  onBackToOrders,
  onPayRegularOrder,
  onPayFlashSaleOrder,
  onCancelRegularOrder,
  onCancelShipment,
  onError,
}) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchOrderDetail = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      const res = await regularOrderApi.getById(orderId);
      setOrder(res.data || null);
    } catch (err) {
      if (onError) onError(err.message || 'Không thể tải chi tiết đơn hàng');
    } finally {
      setLoading(false);
    }
  }, [orderId, onError]);

  useEffect(() => {
    if (orderId) {
      fetchOrderDetail();
    } else {
      setOrder(null);
    }
  }, [orderId, fetchOrderDetail]);

  const formatVND = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN');
    } catch (e) {
      return dateStr;
    }
  };

  // Trường hợp xem chi tiết đơn Flash Sale
  if (flashSaleOrder && !orderId) {
    const fsId = flashSaleOrder.orderId || flashSaleOrder.id;
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onBackToOrders}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black text-slate-900">Chi Tiết Đơn Flash Sale #{fsId}</h1>
              <p className="text-xs text-slate-500">Thời gian đặt: {formatDate(flashSaleOrder.createdAt)}</p>
            </div>
          </div>
          {flashSaleOrder.status === 'PENDING' && (
            <button
              type="button"
              onClick={() => onPayFlashSaleOrder(fsId)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5">
              <CreditCard className="w-4 h-4" />
              <span>Thanh Toán Ngay</span>
            </button>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-slate-500">Trạng thái</p>
              <p className="font-black text-slate-900 mt-0.5">{flashSaleOrder.status}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-slate-500">Số lượng</p>
              <p className="font-black text-slate-900 mt-0.5">{flashSaleOrder.quantity} sản phẩm</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-slate-500">Đơn giá Flash Sale</p>
              <p className="font-black text-indigo-700 mt-0.5">{formatVND(flashSaleOrder.unitPrice)}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200">
              <p className="text-red-600 font-semibold">Tổng thanh toán</p>
              <p className="font-black text-red-700 text-base mt-0.5">{formatVND(flashSaleOrder.totalPrice)}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-bold text-slate-800 text-sm">
              {flashSaleOrder.productName || `Sản phẩm Flash Sale #${flashSaleOrder.productId}`}
            </p>
            <p className="text-slate-500">Sự kiện ID: #{flashSaleOrder.eventId} • Mã sản phẩm: #{flashSaleOrder.productId}</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-14 text-center text-xs text-slate-500 border border-slate-200">
        Đang tải chi tiết đơn hàng...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 space-y-4">
        <Package className="w-14 h-14 text-slate-300 mx-auto" />
        <p className="text-base font-bold text-slate-800">Không tìm thấy thông tin đơn hàng</p>
        <button
          type="button"
          onClick={onBackToOrders}
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs">
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Lịch sử đơn hàng</span>
        </button>
      </div>
    );
  }

  const canCancelOrder =
    order.status !== 'CANCELLED' &&
    order.status !== 'COMPLETED' &&
    (order.shipments || [])
      .filter((s) => s.status !== 'CANCELLED')
      .every((s) => s.status === 'PENDING_PACKING' || s.status === 'AWAITING_PAYMENT');

  const handleCancelWholeOrder = async () => {
    await onCancelRegularOrder(order.id);
    fetchOrderDetail();
  };

  const handleCancelSingleShipment = async (shipmentId) => {
    await onCancelShipment(order.id, shipmentId);
    fetchOrderDetail();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onBackToOrders}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">Đơn hàng {order.orderCode}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">
                {order.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                {order.paymentMethod} • {order.paymentStatus}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ngày đặt: {formatDate(order.createdAt)} • Cập nhật: {formatDate(order.updatedAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchOrderDetail}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center space-x-1">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>
          {order.status === 'PENDING' && order.paymentStatus === 'UNPAID' && (
            <button
              type="button"
              onClick={() => onPayRegularOrder(order)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5">
              <CreditCard className="w-4 h-4" />
              <span>Thanh Toán QR</span>
            </button>
          )}
          {canCancelOrder && (
            <button
              type="button"
              onClick={handleCancelWholeOrder}
              className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs flex items-center space-x-1.5">
              <XCircle className="w-4 h-4" />
              <span>Hủy toàn bộ đơn</span>
            </button>
          )}
        </div>
      </div>

      {/* Line Status Stepper theo phong cách Shopee */}
      <OrderTimelineStepper order={order} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
        {/* Cột trái: Theo dõi kiện hàng Multi-Shipment & Sản phẩm */}
        <div className="lg:col-span-8 space-y-6">
          {/* Các kiện giao vận */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
              <Truck className="w-4 h-4 text-indigo-600" />
              <span>Chi Tiết Vận Chuyển ({(order.shipments || []).length} kiện)</span>
            </h2>

            <div className="space-y-4">
              {(order.shipments || []).map((shp, sIdx) => {
                const canCancelShp =
                  shp.status === 'PENDING_PACKING' || shp.status === 'AWAITING_PAYMENT';
                const currentStepIdx = SHIPMENT_STEPS.findIndex((st) => st.key === shp.status);

                return (
                  <div key={shp.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-indigo-600" />
                        <span className="font-black text-indigo-800">Kiện #{sIdx + 1} • {shp.shipmentCode}</span>
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-slate-700">
                          {shp.carrier}
                        </span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        shp.status === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : shp.status === 'CANCELLED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {shp.status}
                      </span>
                    </div>

                    {/* Thanh tiến trình kiện hàng */}
                    {shp.status !== 'CANCELLED' && (
                      <div className="grid grid-cols-4 gap-1.5 pt-1">
                        {SHIPMENT_STEPS.map((step, idx) => {
                          const reached = currentStepIdx >= idx;
                          return (
                            <div key={step.key} className="text-center space-y-1">
                              <div className={`h-1.5 rounded-full ${reached ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                              <span className={`text-[10px] font-bold block ${reached ? 'text-indigo-700' : 'text-slate-400'}`}>
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-white p-3 rounded-xl border border-slate-200">
                      <div>
                        <p className="text-slate-400">Người nhận:</p>
                        <p className="font-bold text-slate-800">{shp.receiverName} ({shp.receiverPhone})</p>
                        <p className="text-slate-600 mt-0.5">{shp.shippingAddress}</p>
                      </div>
                      <div className="sm:text-right">
                        <p className="text-slate-400">Mã vận đơn:</p>
                        <p className="font-mono font-bold text-slate-800">{shp.trackingNumber}</p>
                        <p className="text-slate-500 mt-0.5">
                          Phí ship: <strong>{Number(shp.shippingFee) === 0 ? 'Miễn phí' : formatVND(shp.shippingFee)}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500">Sản phẩm trong kiện:</p>
                      {(shp.items || []).map((si) => (
                        <div key={si.productId} className="flex justify-between text-slate-700">
                          <span>• {si.productName}</span>
                          <span className="font-bold">x{si.allocatedQuantity}</span>
                        </div>
                      ))}
                    </div>

                    {canCancelShp && (order.shipments || []).length > 1 && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCancelSingleShipment(shp.id)}
                          className="text-[11px] font-bold text-red-600 hover:underline">
                          Hủy riêng kiện này
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Danh sách mặt hàng trong đơn */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
              <Package className="w-4 h-4 text-indigo-600" />
              <span>Danh Sách Sản Phẩm ({(order.items || []).length})</span>
            </h2>
            <div className="space-y-2">
              {(order.items || []).map((it) => (
                <div key={it.productId} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{it.productName}</p>
                    <p className="text-[11px] text-slate-500">
                      Đơn giá: {formatVND(it.unitPrice)} × <strong>{it.quantity}</strong>
                    </p>
                  </div>
                  <span className="font-black text-slate-900 shrink-0">{formatVND(it.subtotal)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cột phải: Tóm tắt thanh toán & Ghi chú */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 lg:sticky lg:top-24">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Receipt className="w-4 h-4 text-emerald-600" />
            <span>Tổng Kết Thanh Toán</span>
          </h2>

          <div className="space-y-2.5">
            <div className="flex justify-between text-slate-600">
              <span>Tiền hàng (tạm tính):</span>
              <span className="font-bold text-slate-900">{formatVND(order.itemsSubtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tổng phí vận chuyển:</span>
              <span className="font-bold text-slate-900">
                {Number(order.totalShippingFee) === 0 ? 'Miễn phí' : formatVND(order.totalShippingFee)}
              </span>
            </div>
            {order.voucherCode && Number(order.voucherDiscount) > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span className="flex items-center space-x-1">
                  <Ticket className="w-3.5 h-3.5" />
                  <span>Voucher ({order.voucherCode}):</span>
                </span>
                <span className="font-bold">-{formatVND(order.voucherDiscount)}</span>
              </div>
            )}
            {Number(order.pointsUsed) > 0 && (
              <div className="flex justify-between text-amber-700">
                <span className="flex items-center space-x-1">
                  <Award className="w-3.5 h-3.5" />
                  <span>Quy đổi {order.pointsUsed} điểm:</span>
                </span>
                <span className="font-bold">-{formatVND(order.pointsDiscount)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
              <span className="font-black text-slate-900 text-sm">Tổng thanh toán:</span>
              <span className="text-2xl font-black text-red-600">{formatVND(order.totalAmount)}</span>
            </div>
          </div>

          {order.note && (
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500">Ghi chú đơn hàng:</p>
              <p className="text-slate-700 mt-0.5">{order.note}</p>
            </div>
          )}

          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Mọi thay đổi hủy đơn/hủy kiện tự động hoàn tồn kho & điểm thưởng theo quy định.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
