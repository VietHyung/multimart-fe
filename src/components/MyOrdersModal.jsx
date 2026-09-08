import React from 'react';
import { PackageCheck, X, CreditCard, ShieldCheck, RefreshCw, ShoppingBag } from 'lucide-react';

/**
 * =========================================================================
 * BÀI HỌC REACT: HIỂN THỊ DANH SÁCH & XỬ LÝ SỰ KIỆN NÚT BẤM (MyOrdersModal)
 * =========================================================================
 * Sử dụng hàm .map() của JavaScript để render danh sách đơn hàng động từ API.
 */
export const MyOrdersModal = ({
  isOpen,
  onClose,
  orders = [],
  loading,
  onPayOrder,
  isPaying,
  onRefresh,
  onGoToFlashSale,
}) => {
  if (!isOpen) return null;

  const formatVND = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN');
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Lịch Sử Đơn Hàng Flash Sale</h3>
              <p className="text-xs text-slate-500">Tự động hủy và hoàn trả tồn kho nếu quá 15 phút chưa thanh toán</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Orders List Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs text-slate-500">Đang tải danh sách đơn hàng...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-600">Bạn chưa đặt đơn hàng Flash Sale nào</p>
              <button 
                onClick={() => {
                  onClose();
                  onGoToFlashSale();
                }} 
                className="mt-3 text-xs text-red-600 font-bold hover:underline">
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
                  className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-100/70 transition-colors">
                  
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-800 text-sm">#{orderIdentifier}</span>
                      
                      {/* Status Badge */}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        order.status === 'PENDING' 
                          ? 'bg-amber-100 text-amber-800 border-amber-300' 
                          : order.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-red-100 text-red-800 border-red-300'
                      }`}>
                        {order.status === 'PENDING' ? '⏳ CHỜ THANH TOÁN (15P)' : 
                         order.status === 'CONFIRMED' ? '✅ ĐÃ THANH TOÁN' : '❌ ĐÃ HỦY (QUÁ HẠN)'}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-700">{order.productName || 'Sản phẩm Flash Sale'}</p>
                    <div className="text-[11px] text-slate-500 flex items-center space-x-3">
                      <span>Số lượng: <strong>{order.quantity}</strong></span>
                      <span>Tổng: <strong className="text-red-600 font-bold">{formatVND(order.totalPrice)}</strong></span>
                      <span>Thời gian: {formatDate(order.createdAt)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 self-end sm:self-center">
                    {order.status === 'PENDING' ? (
                      <button 
                        onClick={() => onPayOrder(orderIdentifier)}
                        disabled={isPaying}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-sm transition-all flex items-center space-x-1.5">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>{isPaying ? 'ĐANG XỬ LÝ...' : 'Thanh Toán Ngay'}</span>
                      </button>
                    ) : order.status === 'CONFIRMED' ? (
                      <span className="text-xs text-emerald-600 font-bold flex items-center space-x-1">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Thành Công</span>
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium italic">
                        Kho đã hoàn trả
                      </span>
                    )}
                  </div>

                </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span>Hệ thống kiểm tra hết hạn tự động qua RabbitMQ Delay Queue</span>
          <button onClick={onRefresh} className="text-indigo-600 font-bold hover:underline flex items-center space-x-1">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tải Lại Danh Sách</span>
          </button>
        </div>

      </div>
    </div>
  );
};
