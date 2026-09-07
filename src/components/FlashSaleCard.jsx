import React from 'react';
import { Zap, Flame } from 'lucide-react';

/**
 * =========================================================================
 * BÀI HỌC REACT: TÁI SỬ DỤNG COMPONENT (FlashSaleCard)
 * =========================================================================
 * Component nhận từng item sản phẩm qua props và định dạng dữ liệu (tiền tệ, % tồn kho).
 */
export const FlashSaleCard = ({ item, onOrder, isOrdering }) => {
  // Tính % kho đã bán
  const calculatePercentage = () => {
    if (!item.totalAllocated || item.totalAllocated <= 0) return 0;
    const sold = item.totalAllocated - (item.availableStock || 0);
    return Math.min(100, Math.max(0, Math.round((sold / item.totalAllocated) * 100)));
  };

  const isSoldOut = item.soldOut || item.availableStock <= 0;

  // Định dạng tiền tệ VND
  const formatVND = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group relative">
      
      {/* Discount Badge */}
      <div className="absolute top-3 left-3 z-10 bg-red-600 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md">
        -{item.discountPercentage}%
      </div>

      {/* Image */}
      <div className="h-48 bg-slate-100 flex items-center justify-center overflow-hidden relative">
        <img 
          src={item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80'} 
          alt={item.productName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';
          }}
        />
        {isSoldOut && (
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-sm font-black uppercase tracking-wider shadow">
              CHÁY HÀNG
            </span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-bold text-slate-800 text-sm line-clamp-2 leading-snug group-hover:text-red-600 transition-colors">
            {item.productName}
          </h3>
          
          {/* Price */}
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-lg font-black text-red-600">{formatVND(item.flashPrice)}</span>
            <span className="text-xs text-slate-400 line-through">{formatVND(item.originalPrice)}</span>
          </div>
        </div>

        {/* Stock Bar */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span className="flex items-center space-x-1 text-orange-600 font-bold">
              <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
              <span>Tồn kho: {item.availableStock} / {item.totalAllocated}</span>
            </span>
            <span>Tối đa {item.purchaseLimitPerUser}/khách</span>
          </div>
          
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
            <div 
              className="bg-gradient-to-r from-orange-500 to-red-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${calculatePercentage()}%` }}>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={() => onOrder(item)}
          disabled={isSoldOut || isOrdering}
          className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all ${
            isSoldOut 
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white shadow-md shadow-red-500/20 active:scale-98'
          }`}>
          <Zap className="w-4 h-4 fill-white" />
          <span>{isSoldOut ? 'ĐÃ BÁN HẾT' : 'SĂN DEAL NGAY'}</span>
        </button>
      </div>

    </div>
  );
};
