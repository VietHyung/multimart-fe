import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * =========================================================================
 * BÀI HỌC REACT: CONTROLLED COMPONENTS & FORM HANDLING (AuthModal)
 * =========================================================================
 * Form trong React gọi là "Controlled Component" khi giá trị của thẻ <input>
 * được điều khiển trực tiếp bởi React State thông qua `value` và `onChange`.
 */
export const AuthModal = ({ isOpen, onClose, initialTab = 'login', onSuccess, onError }) => {
  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  // State cho Form Đăng nhập
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // State cho Form Đăng ký
  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
  });

  if (!isOpen) return null;

  // Điền nhanh tài khoản kiểm thử
  const handleQuickFill = (type) => {
    if (type === 'buyer') {
      setLoginForm({ email: 'buyer@multimart.com', password: '123456' });
    } else {
      setLoginForm({ email: 'admin@multimart.com', password: 'Admin@123456' });
    }
  };

  // Submit Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(loginForm);
      onSuccess(`Chào mừng trở lại, ${user.fullName || 'Bạn'}!`);
      onClose();
    } catch (err) {
      onError(err.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  // Submit Register
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(registerForm);
      onSuccess(`Đăng ký thành công! Xin chào ${user.fullName}`);
      onClose();
    } catch (err) {
      onError(err.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
        
        {/* Tab switcher */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex space-x-4">
            <button 
              onClick={() => setTab('login')}
              className={`pb-2 text-sm transition-colors ${
                tab === 'login' 
                  ? 'border-b-2 border-red-600 text-red-600 font-bold' 
                  : 'text-slate-500 font-medium hover:text-slate-800'
              }`}>
              Đăng Nhập
            </button>
            <button 
              onClick={() => setTab('register')}
              className={`pb-2 text-sm transition-colors ${
                tab === 'register' 
                  ? 'border-b-2 border-red-600 text-red-600 font-bold' 
                  : 'text-slate-500 font-medium hover:text-slate-800'
              }`}>
              Tạo Tài Khoản
            </button>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Demo Fill Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1.5">
          <p className="font-bold flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Điền nhanh tài khoản kiểm thử:</span>
          </p>
          <div className="flex items-center space-x-2">
            <button 
              type="button"
              onClick={() => handleQuickFill('buyer')}
              className="px-2.5 py-1 rounded bg-white border border-amber-300 hover:bg-amber-100 font-semibold text-[11px] transition-colors">
              👤 Buyer Test (Khách)
            </button>
            <button 
              type="button"
              onClick={() => handleQuickFill('admin')}
              className="px-2.5 py-1 rounded bg-white border border-amber-300 hover:bg-amber-100 font-semibold text-[11px] transition-colors">
              🛡️ Admin Test (Quản trị)
            </button>
          </div>
        </div>

        {/* Login Form */}
        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input 
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                placeholder="example@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu</label>
              <input 
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all">
              {loading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP VÀO HỆ THỐNG'}
            </button>
          </form>
        ) : (
          /* Register Form */
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên</label>
              <input 
                type="text"
                required
                value={registerForm.fullName}
                onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                placeholder="Nguyễn Văn A"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input 
                type="email"
                required
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                placeholder="nguyenvana@gmail.com"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu (ít nhất 6 ký tự)</label>
              <input 
                type="password"
                required
                minLength={6}
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại (tùy chọn)</label>
              <input 
                type="tel"
                value={registerForm.phone}
                onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                placeholder="0912345678"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all">
              {loading ? 'ĐANG TẠO TÀI KHOẢN...' : 'TẠO TÀI KHOẢN MỚI'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
