import React, { useState } from 'react';
import { X, ShieldAlert, Flame } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../services/api';

/**
 * =========================================================================
 * BÀI HỌC REACT: QUẢN TRỊ VIÊN & TƯƠNG TÁC API (AdminModal)
 * =========================================================================
 */
export const AdminModal = ({ isOpen, onClose, activeEventId, onSuccess, onError, onWarmUpSuccess }) => {
  const { currentUser, isAdmin, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [eventId, setEventId] = useState(activeEventId || 1);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Bảng Điều Khiển Quản Trị Flash Sale</h3>
              <p className="text-xs text-slate-500">Khởi tạo sự kiện mẫu và Làm nóng Redis Cache</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          
          {/* Step 1: Status */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between font-bold">
              <span>Trạng thái tài khoản hiện tại:</span>
              <span className={isAdmin ? 'text-emerald-600' : 'text-amber-600'}>
                {isAdmin ? 'Đã có quyền ADMIN' : 'Chưa có quyền ADMIN'}
              </span>
            </div>
            <p className="text-slate-500">Để thực hiện các lệnh quản trị bên dưới, bạn cần đăng nhập bằng tài khoản có quyền `ROLE_ADMIN`.</p>
            {!isAdmin && (
              <button 
                onClick={handleQuickAdminLogin}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-semibold transition-colors">
                Đăng Nhập Ngay Với Admin Mẫu
              </button>
            )}
          </div>

          {/* Step 2: Cache Warm-up */}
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

        <div className="pt-2 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs">
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
};
