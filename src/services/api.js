import axios from 'axios';

/**
 * Cấu hình Axios Client cho ứng dụng React MultiMart
 * Nhờ cấu hình Proxy trong vite.config.js, toàn bộ request bắt đầu bằng /api
 * sẽ được tự động chuyển hướng tới http://localhost:8080 mà không lo lỗi CORS.
 */
const apiClient = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Tự động đính kèm JWT Bearer Token vào Header nếu có
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('multimart_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Bóc tách ApiResponse<T> và xử lý ngoại lệ tập trung
apiClient.interceptors.response.use(
  (response) => {
    // Trả về thẳng object ApiResponse { success, message, data }
    return response.data;
  },
  (error) => {
    const errorData = error.response ? error.response.data : null;
    let message = 'Có lỗi xảy ra, vui lòng thử lại sau';
    let code = 9999;

    if (errorData) {
      message = errorData.message || message;
      code = errorData.code || (error.response ? error.response.status : 9999);
      
      // Xử lý token hết hạn (HTTP 401)
      if (error.response && error.response.status === 401) {
        if (localStorage.getItem('multimart_token')) {
          localStorage.removeItem('multimart_token');
          localStorage.removeItem('multimart_user');
          window.dispatchEvent(new Event('auth-expired'));
        }
      }
    }
    return Promise.reject({ code, message, original: error });
  }
);

// Danh mục các API dịch vụ
export const authApi = {
  login: (credentials) => apiClient.post('/api/v1/auth/login', credentials),
  register: (userData) => apiClient.post('/api/v1/auth/register', userData),
  getCurrentUser: () => apiClient.get('/api/v1/auth/me'),
};

export const productApi = {
  getProducts: (page = 0, size = 12) => apiClient.get(`/api/v1/products?page=${page}&size=${size}`),
  getProductById: (id) => apiClient.get(`/api/v1/products/${id}`),
  createProduct: (data) => apiClient.post('/api/v1/products', data),
};

export const flashSaleApi = {
  getActiveEvents: () => apiClient.get('/api/v1/flash-sales/active'),
  getEventDetails: (id) => apiClient.get(`/api/v1/flash-sales/${id}`),
};

export const orderApi = {
  placeOrderAsync: (orderData) => apiClient.post('/api/v1/flash-sales/orders', orderData),
  getTrackingStatus: (trackingId) => apiClient.get(`/api/v1/flash-sales/orders/tracking/${trackingId}`),
  getMyOrders: (page = 0, size = 30) => apiClient.get(`/api/v1/flash-sales/orders/my-orders?page=${page}&size=${size}`),
  payOrder: (orderId) => apiClient.post(`/api/v1/flash-sales/orders/${orderId}/pay`),
};

export const adminApi = {
  createEvent: (eventData) => apiClient.post('/api/v1/admin/flash-sales', eventData),
  addProductToEvent: (eventId, productData) => apiClient.post(`/api/v1/admin/flash-sales/${eventId}/products`, productData),
  warmUpEvent: (eventId) => apiClient.post(`/api/v1/admin/flash-sales/${eventId}/warm-up`),
};

export default apiClient;
