import React from 'react';
import { ShoppingCart, Zap } from 'lucide-react';

/**
 * Component hiển thị thông tin sản phẩm thông thường kèm nút Thêm vào giỏ & Mua ngay.
 */
export const ProductCard = ({ product, onAddToCart, onBuyNow, onViewDetail }) => {
  const formatVND = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const stock = product.totalStock ?? product.stockQuantity ?? 0;
  const outOfStock = stock <= 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div
        onClick={() => onViewDetail && onViewDetail(product)}
        className="h-44 bg-slate-100 flex items-center justify-center overflow-hidden relative cursor-pointer group">
        <img 
          src={product.imageUrl || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80'} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80';
          }}
        />
        {outOfStock && (
          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
            Hết hàng
          </span>
        )}
      </div>
      
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
            {product.categoryName || 'Sản phẩm'}
          </span>
          <h3
            onClick={() => onViewDetail && onViewDetail(product)}
            className="font-semibold text-slate-800 text-sm mt-1 line-clamp-2 cursor-pointer hover:text-indigo-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-1">{product.description}</p>
        </div>

        <div className="space-y-3">
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 block">Giá niêm yết</span>
              <span className="text-base font-bold text-slate-900">{formatVND(product.originalPrice || product.price)}</span>
            </div>
            <span className="text-xs text-slate-500 font-medium">Kho: {stock}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart && onAddToCart(product)}
              className="py-2 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center space-x-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Thêm giỏ</span>
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onBuyNow && onBuyNow(product)}
              className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center space-x-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Mua ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
