import React, { useState } from 'react';
import { X, ShieldAlert, Flame, PlusCircle, Sparkles, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminApi, productApi } from '../services/api';

/**
 * =========================================================================
 * BÀI HỌC REACT: QUẢN LÝ TÁC VỤ QUẢN TRỊ & TẠO SẢN PHẨM MỚI (AdminModal)
 * =========================================================================
 * Component này minh họa:
 * 1. Chuyển đổi qua lại giữa các Tab chức năng bằng `useState('tab')`.
 * 2. Form thêm sản phẩm với Controlled Components (`value` & `onChange`).
 * 3. Gọi API có kiểm tra quyền bảo mật ROLE_ADMIN.
 */
export const AdminModal = ({
  isOpen,
  onClose,
  activeEventId,
  onSuccess,
  onError,
  onWarmUpSuccess,
  onProductCreated,
}) => {
  const { currentUser, isAdmin, login } = useAuth();
  const [activeTab, setActiveTab] = useState('createProduct'); // 'createProduct' hoặc 'warmUp'
  const [loading, setLoading] = useState(false);
  const [eventId, setEventId] = useState(activeEventId || 1);

  // State cho Form tạo sản phẩm mới
  const [productForm, setProductForm] = useState({
    name: '',
    originalPrice: '',
    totalStock: '',
    imageUrl: '',
    description: '',
  });

  if (!isOpen) return null;

  // Đăng nhập nhanh tài khoản Admin
  const handleQuickAdminLogin = async () => {
    try {
      await login({ email: 'admin@multimart.com', password: 'Admin@123456' });
      onSuccess('Đã đăng nhập thành công quyền Quản Trị Viên (Admin)');
    } catch (err) {
      onError(err.message || 'Đăng nhập admin thất bại');
    }
  };

  // Kích hoạt Cache Warm-up
  const handleWarmUp = async () => {
    setLoading(true);
    try {
      const res = await adminApi.warmUpEvent(eventId);
      onSuccess(`Làm nóng Redis thành công! Đã nạp ${res.data?.totalProductsWarmedUp || 'tất cả'} sản phẩm vào RAM`);
      if (onWarmUpSuccess) onWarmUpSuccess();
    } catch (err) {
      onError(err.message || 'Warm-up thất bại. Hãy chắc chắn bạn đã đăng nhập quyền ADMIN');
    } finally {
      setLoading(false);
    }
  };

  // Điền nhanh thông tin sản phẩm mẫu
  const handleQuickFillProduct = (type) => {
    if (type === 'macbook') {
      setProductForm({
        name: 'MacBook Pro 14 M3 Pro 18GB 512GB Space Black',
        originalPrice: 49990000,
        totalStock: 50,
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80',
        description: 'Laptop đồ họa chuyên nghiệp màn hình Liquid Retina XDR, thời lượng pin 18 giờ.',
      });
    } else if (type === 'mouse') {
      setProductForm({
        name: 'Chuột không dây Logitech MX Master 3S',
        originalPrice: 2490000,
        totalStock: 120,
        imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&q=80',
        description: 'Chuột công thái học cao cấp, con lăn MagSpeed siêu tốc, cảm biến 8000 DPI mọi bề mặt.',
      });
    } else {
      setProductForm({
        name: 'Màn hình Dell UltraSharp U2723QE 27 inch 4K IPS Black',
        originalPrice: 14290000,
        totalStock: 35,
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80',
        description: 'Màn hình đồ họa chuyên sâu 4K tấm nền IPS Black tương phản 2000:1, chuẩn màu DCI-P3 98%.',
      });
    }
  };

  // Xử lý gửi Form tạo sản phẩm
  const handleCreateProductSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      onError('Bạn cần đăng nhập với tài khoản Quản trị (Admin) để tạo sản phẩm');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        originalPrice: Number(productForm.originalPrice),
        totalStock: Number(productForm.totalStock),
        imageUrl: productForm.imageUrl.trim() || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80',
        description: productForm.description.trim() || 'Sản phẩm chính hãng MultiMart',
      };

      const res = await productApi.createProduct(payload);
      onSuccess(`Tạo sản phẩm "${payload.name}" thành công!`);

      // Cập nhật lại danh sách sản phẩm ở Component cha
      if (onProductCreated) {
        onProductCreated(res.data);
      }

      // Reset form và đóng modal
      setProductForm({
        name: '',
        originalPrice: '',
        totalStock: '',
        imageUrl: '',
        description: '',
      });
      onClose();
    } catch (err) {
      onError(err.message || 'Tạo sản phẩm thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Bảng Điều Khiển Quản Trị Viên</h3>
              <p className="text-xs text-slate-500">Tạo sản phẩm mới & Làm nóng Redis Cache</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex space-x-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('createProduct')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
              activeTab === 'createProduct'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}>
            <PlusCircle className="w-3.5 h-3.5 text-indigo-600" />
            <span>Tạo Sản Phẩm Mới</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('warmUp')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
              activeTab === 'warmUp'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}>
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>Warm-Up Cache</span>
          </button>
        </div>

        {/* Status Check Admin */}
        {!isAdmin && (
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center justify-between text-xs text-amber-800">
            <div>
              <p className="font-bold">Bạn chưa đăng nhập quyền Admin</p>
              <p className="text-[11px] text-amber-700">Cần quyền ROLE_ADMIN để gọi API tạo sản phẩm / warm-up.</p>
            </div>
            <button
              type="button"
              onClick={handleQuickAdminLogin}
              className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] shrink-0 transition-colors">
              Đăng Nhập Admin
            </button>
          </div>
        )}

        {/* TAB 1: FORM TẠO SẢN PHẨM MỚI */}
        {activeTab === 'createProduct' && (
          <div className="space-y-4 text-xs">
            {/* Quick Fill Suggestions */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center space-x-1 font-bold text-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Điền nhanh sản phẩm mẫu:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickFillProduct('macbook')}
                  className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-indigo-50 font-medium text-[11px] transition-colors">
                  💻 MacBook Pro M3
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFillProduct('mouse')}
                  className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-indigo-50 font-medium text-[11px] transition-colors">
                  🖱️ Chuột MX Master
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFillProduct('monitor')}
                  className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-indigo-50 font-medium text-[11px] transition-colors">
                  🖥️ Màn hình Dell 4K
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateProductSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="VD: iPhone 16 Pro Max 256GB"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Giá gốc (VNĐ) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1000"
                    step="1000"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                    placeholder="VD: 34990000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Số lượng kho <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={productForm.totalStock}
                    onChange={(e) => setProductForm({ ...productForm, totalStock: e.target.value })}
                    placeholder="VD: 100"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Đường dẫn hình ảnh (URL)</label>
                <input
                  type="url"
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mô tả sản phẩm</label>
                <textarea
                  rows="2"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Mô tả thông số hoặc tính năng nổi bật..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center space-x-1.5">
                <Package className="w-4 h-4" />
                <span>{loading ? 'ĐANG TẠO...' : 'TẠO SẢN PHẨM MỚI VÀO KHO'}</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: WARM-UP REDIS CACHE */}
        {activeTab === 'warmUp' && (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-800 flex items-center space-x-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Làm Nóng Bộ Nhớ Đệm (Cache Warm-Up)</span>
              </h4>
              <p className="text-slate-500">
                Nạp số lượng tồn kho của sự kiện Flash Sale vào RAM Redis (<code className="text-red-600">flashsale:stock:&#123;eventId&#125;:&#123;productId&#125;</code>) trước khi mở bán.
              </p>
              <div className="flex items-center space-x-2">
                <input 
                  type="number"
                  value={eventId}
                  onChange={(e) => setEventId(Number(e.target.value))}
                  placeholder="ID Sự kiện (vd: 1)"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-28 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                <button 
                  onClick={handleWarmUp}
                  disabled={loading}
                  className="flex-1 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold transition-colors">
                  {loading ? 'ĐANG WARM UP...' : '🔥 WARM-UP LÊN REDIS'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs">
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
};
