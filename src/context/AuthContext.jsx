import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

/**
 * =========================================================================
 * BÀI HỌC REACT: REACT CONTEXT API & GLOBAL STATE
 * =========================================================================
 * Context API giúp chúng ta chia sẻ dữ liệu (như trạng thái đăng nhập, User, JWT)
 * cho bất kỳ Component con nào trong ứng dụng mà KHÔNG CẦN truyền Props qua từng tầng (Prop Drilling).
 */

// 1. Khởi tạo Context
const AuthContext = createContext(null);

// 2. AuthProvider Component bao bọc toàn bộ ứng dụng
export const AuthProvider = ({ children }) => {
  // useState quản lý trạng thái User hiện tại
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // useEffect chạy 1 lần khi ứng dụng khởi động để kiểm tra localStorage
  useEffect(() => {
    const token = localStorage.getItem('multimart_token');
    const savedUser = localStorage.getItem('multimart_user');
    if (token && savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('multimart_token');
        localStorage.removeItem('multimart_user');
        setCurrentUser(null);
      }
    }
    setLoading(false);

    // Lắng nghe sự kiện token hết hạn từ interceptor
    const handleAuthExpired = () => {
      setCurrentUser(null);
    };
    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, []);

  // Hàm xử lý Đăng nhập
  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    if (res.data && res.data.accessToken) {
      const user = res.data.user || {};
      localStorage.setItem('multimart_token', res.data.accessToken);
      if (res.data.refreshToken) {
        localStorage.setItem('multimart_refresh_token', res.data.refreshToken);
      }
      localStorage.setItem('multimart_user', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    }
    throw new Error('Dữ liệu phản hồi không hợp lệ');
  };

  // Hàm xử lý Đăng ký và tự động đăng nhập
  const register = async (userData) => {
    await authApi.register(userData);
    return await login({ email: userData.email, password: userData.password });
  };

  // Hàm xử lý Đăng xuất
  const logout = () => {
    localStorage.removeItem('multimart_token');
    localStorage.removeItem('multimart_refresh_token');
    localStorage.removeItem('multimart_user');
    setCurrentUser(null);
  };

  // Làm mới thông tin người dùng hiện tại (sau khi cập nhật hồ sơ hoặc cộng điểm)
  const refreshProfile = async () => {
    try {
      const res = await authApi.getCurrentUser();
      if (res.data) {
        localStorage.setItem('multimart_user', JSON.stringify(res.data));
        setCurrentUser(res.data);
      }
      return res.data;
    } catch (e) {
      return null;
    }
  };

  const isLoggedIn = !!currentUser;
  const isAdmin = currentUser?.roles?.includes('ROLE_ADMIN') || false;

  const value = {
    currentUser,
    isLoggedIn,
    isAdmin,
    loading,
    login,
    register,
    logout,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// 3. Custom Hook useAuth() giúp các Component con sử dụng ngắn gọn
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
