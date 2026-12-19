import React from 'react';
import { Zap, Flame, Grid, PackageCheck, LogOut, Home, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * =========================================================================
 * BÀI HỌC REACT: COMPONENT PROPS & CONDITIONAL RENDERING
 * =========================================================================
 * Navbar nhận các hàm điều khiển tab và modal thông qua `props` (Destructuring).
 * Sử dụng toán tử điều kiện (ternary, &&) để hiển thị giao diện tùy theo
 * trạng thái đăng nhập lấy từ `useAuth()`.
 */
export const Navbar = ({
  currentTab,
  setCurrentTab,
  openAuthModal,
  openMyOrdersModal,
  openCartDrawer,
  openProfileModal,
  cartCount = 0,
  pendingOrderCount = 0,
}) => {
  const { currentUser, isLoggedIn, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 glass-nav border-b border-slate-200/80 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo MultiMart */}
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center space-x-3 cursor-pointer select-none">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-flash-red to-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/30">
              <Zap className="w-6 h-6 fill-white" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 bg-clip-text text-transparent">
                  MultiMart
                </span>
                <span className="text-[10px] uppercase font-black tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                  REACT
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">High-Concurrency Flash-Sale Platform</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button 
              onClick={() => setCurrentTab('home')}
              className={`px-3.5 py-2 rounded-lg text-sm transition-colors flex items-center space-x-1.5 ${
                currentTab === 'home' 
                  ? 'bg-slate-100 text-slate-900 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}>
              <Home className="w-4 h-4" />
              <span>Trang Chủ</span>
            </button>

            <button 
              onClick={() => setCurrentTab('flashsale')}
              className={`px-3.5 py-2 rounded-lg text-sm transition-colors flex items-center space-x-1.5 relative ${
                currentTab === 'flashsale' 
                  ? 'bg-red-50 text-red-600 font-bold' 
                  : 'text-slate-600 hover:text-red-600 hover:bg-red-50/50'
              }`}>
              <Flame className="w-4 h-4 text-orange-500 fire-flicker" />
              <span>Flash Sale</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            </button>

            <button 
              onClick={() => setCurrentTab('products')}
              className={`px-3.5 py-2 rounded-lg text-sm transition-colors flex items-center space-x-1.5 ${
                currentTab === 'products' 
                  ? 'bg-slate-100 text-slate-900 font-bold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}>
              <Grid className="w-4 h-4" />
              <span>Sản Phẩm</span>
            </button>

            {isLoggedIn && (
              <button 
                onClick={openMyOrdersModal}
                className={`px-3.5 py-2 rounded-lg text-sm transition-colors flex items-center space-x-1.5 ${
                  currentTab === 'orders' || currentTab === 'order-detail'
                    ? 'bg-emerald-50 text-emerald-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}>
                <PackageCheck className="w-4 h-4 text-emerald-600" />
                <span>Đơn Hàng Của Tôi</span>
                {pendingOrderCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white animate-pulse">
                    {pendingOrderCount}
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* User Actions & Admin Controls */}
          <div className="flex items-center space-x-2.5">
            {/* Nút Giỏ hàng */}
            <button
              onClick={openCartDrawer}
              title="Giỏ hàng của tôi"
              className="relative px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-xs font-bold text-indigo-700 hover:bg-indigo-100 flex items-center space-x-1.5 transition-colors">
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Giỏ Hàng</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Auth Buttons */}
            {isLoggedIn ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                <button
                  type="button"
                  onClick={openProfileModal}
                  title="Xem hồ sơ & điểm thưởng"
                  className="flex items-center space-x-2 px-2 py-1 rounded-xl hover:bg-slate-100 transition-colors text-left">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-inner">
                    {currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden lg:block text-left text-xs leading-tight">
                    <p className="font-bold text-slate-800 truncate max-w-[120px]">{currentUser.fullName}</p>
                    <span className="inline-block px-1 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-700">
                      {currentUser.points ?? 0} điểm
                    </span>
                  </div>
                </button>
                <button 
                  onClick={logout}
                  title="Đăng xuất"
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => openAuthModal('login')}
                  className="px-3 py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors">
                  Đăng Nhập
                </button>
                <button 
                  onClick={() => openAuthModal('register')}
                  className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white text-sm font-bold shadow-sm transition-all">
                  Đăng Ký
                </button>
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
