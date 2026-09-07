import React from 'react';
import { Cpu, Check, Loader2, Database, CreditCard } from 'lucide-react';

/**
 * =========================================================================
 * BÀI HỌC REACT: QUẢN LÝ TIẾN TRÌNH BẤT ĐỒNG BỘ (ASYNC PIPELINE MODAL)
 * =========================================================================
 * Component hiển thị trạng thái thực tế của luồng đặt hàng qua RabbitMQ:
 * - orderPipelineStep: 1 (Redis RAM), 2 (RabbitMQ), 3 (Hoàn tất ghi DB)
 * - pollCount: số lần Frontend đã thăm dò trạng thái qua API
 */
export const OrderProgressModal = ({
  isOpen,
  onClose,
  orderPipelineStep,
  activeTrackingId,
  pollCount,
  createdOrder,
  onPayOrder,
  isPaying,
  onOpenMyOrders,
}) => {
  if (!isOpen) return null;

  const formatVND = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 text-center animate-scale-up">
        
        {/* Header */}
        <div>
          <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Cpu className="w-8 h-8 animate-pulse" />
          </div>
          <h3 className="text-xl font-black text-slate-900">ĐANG XỬ LÝ ĐẶT HÀNG FLASH SALE</h3>
          <p className="text-xs text-slate-500 mt-1">Kiến trúc bất đồng bộ chịu tải cao (High Concurrency Decoupled)</p>
        </div>

        {/* Pipeline 3-step Visualization */}
        <div className="space-y-3 text-left bg-slate-50 p-4 rounded-2xl border border-slate-200">
          
          {/* Step 1: Redis RAM */}
          <div className="flex items-center space-x-3 text-xs">
            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">Trừ tồn kho nguyên tử RAM (Redis Lua Script)</p>
              <p className="text-[11px] text-slate-500">Đã trừ kho và ghi nhận hash người mua trong &lt; 2ms</p>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded">DONE</span>
          </div>

          {/* Step 2: RabbitMQ Queue */}
          <div className="flex items-center space-x-3 text-xs">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
              orderPipelineStep >= 2 ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white animate-spin'
            }`}>
              {orderPipelineStep >= 2 ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Loader2 className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">Đẩy vào hàng đợi RabbitMQ (Decoupled Queue)</p>
              <p className="text-[11px] text-slate-500">
                Tracking UUID: <span className="font-mono text-slate-700">{activeTrackingId || 'Đang cấp phát...'}</span>
              </p>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              orderPipelineStep >= 2 ? 'text-emerald-600 bg-emerald-100' : 'text-amber-600 bg-amber-100'
            }`}>
              {orderPipelineStep >= 2 ? 'DONE' : 'WAITING'}
            </span>
          </div>

          {/* Step 3: Database & TTL Expiration */}
          <div className="flex items-center space-x-3 text-xs">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
              orderPipelineStep >= 3 ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-600'
            }`}>
              {orderPipelineStep >= 3 ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">Consumer lưu PostgreSQL & Hẹn giờ hủy 15 phút</p>
              <p className="text-[11px] text-slate-500">Đơn hàng được lưu bền vững, kích hoạt Delay Queue TTL 15m</p>
            </div>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              orderPipelineStep >= 3 ? 'text-emerald-600 bg-emerald-100' : 'text-slate-500 bg-slate-200'
            }`}>
              {orderPipelineStep >= 3 ? 'DONE' : 'PENDING'}
            </span>
          </div>

        </div>

        {/* Polling indicator */}
        {orderPipelineStep < 3 && (
          <div className="flex items-center justify-center space-x-2 text-xs text-slate-500">
            <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Đang kiểm tra kết quả ghi đĩa (Lượt thử {pollCount})...</span>
          </div>
        )}

        {/* Success Result */}
        {orderPipelineStep >= 3 && createdOrder && (
          <div className="space-y-4 pt-2">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-emerald-800 text-left space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold">Mã đơn hàng: #{createdOrder.id}</span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">CHỜ THANH TOÁN (15 PHÚT)</span>
              </div>
              <p>Sản phẩm: <strong>{createdOrder.productName}</strong> (x{createdOrder.quantity})</p>
              <p>Tổng tiền: <strong className="text-red-600 text-sm">{formatVND(createdOrder.totalPrice)}</strong></p>
            </div>

            <div className="flex items-center space-x-3">
              <button 
                onClick={() => onPayOrder(createdOrder.id)}
                disabled={isPaying}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center space-x-1.5">
                <CreditCard className="w-4 h-4" />
                <span>{isPaying ? 'ĐANG XỬ LÝ...' : 'THANH TOÁN NGAY'}</span>
              </button>
              
              <button 
                onClick={() => {
                  onClose();
                  onOpenMyOrders();
                }}
                className="px-4 py-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors">
                Xem Lịch Sử
              </button>
            </div>
          </div>
        )}

        {orderPipelineStep >= 3 && (
          <button 
            onClick={onClose} 
            className="text-xs text-slate-400 hover:text-slate-600 font-semibold">
            Đóng cửa sổ
          </button>
        )}

      </div>
    </div>
  );
};
