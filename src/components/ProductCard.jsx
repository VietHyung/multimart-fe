import React from 'react';

/**
 * Component hiển thị thông tin sản phẩm thông thường
 */
export const ProductCard = ({ product }) => {
  const formatVND = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div className="h-44 bg-slate-100 flex items-center justify-center overflow-hidden">
        <img 
          src={product.imageUrl || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80'} 
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80';
          }}
        />
      </div>
      
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
            {product.categoryName || 'Sản phẩm'}
          </span>
          <h3 className="font-semibold text-slate-800 text-sm mt-1 line-clamp-2">{product.name}</h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-1">{product.description}</p>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Giá niêm yết</span>
            <span className="text-base font-bold text-slate-900">{formatVND(product.originalPrice || product.price)}</span>
          </div>
          <span className="text-xs text-slate-500 font-medium">Kho: {product.totalStock || product.stockQuantity}</span>
        </div>
      </div>
    </div>
  );
};
