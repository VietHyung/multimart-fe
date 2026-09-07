import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

/**
 * =========================================================================
 * BÀI HỌC REACT: ENTRY POINT & PROVIDER PATTERN (main.jsx)
 * =========================================================================
 * - ReactDOM.createRoot: Khởi tạo React 18 Concurrent Root.
 * - AuthProvider: Bao bọc toàn bộ component <App /> để bất kỳ component con nào
 *   bên trong cũng có thể truy cập trạng thái đăng nhập qua useAuth().
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
