import axios from 'axios';

/**
 * Cấu hình Axios Client cho ứng dụng React MultiMart
 * Tự động đính kèm Access Token và tự Refresh Token khi nhận lỗi 401.
 */
const apiClient = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

function onTokenRefreshed(newToken) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

function clearAuthSession() {
  localStorage.removeItem('multimart_token');
  localStorage.removeItem('multimart_refresh_token');
  localStorage.removeItem('multimart_user');
  window.dispatchEvent(new Event('auth-expired'));
}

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

// Response Interceptor: Bóc tách ApiResponse<T> & Tự động Refresh Token khi gặp 401
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response ? error.response.status : null;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/api/v1/auth/login') &&
      !originalRequest.url?.includes('/api/v1/auth/refresh')
    ) {
      const refreshToken = localStorage.getItem('multimart_refresh_token');
      if (refreshToken) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            subscribeTokenRefresh((newToken) => {
              if (!newToken) {
                reject(error);
                return;
              }
              originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
              resolve(apiClient(originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;
        try {
          const refreshRes = await axios.post('/api/v1/auth/refresh', { refreshToken });
          const newToken = refreshRes.data?.data?.accessToken;
          const newRefresh = refreshRes.data?.data?.refreshToken;
          const user = refreshRes.data?.data?.user;
          if (newToken) {
            localStorage.setItem('multimart_token', newToken);
            if (newRefresh) localStorage.setItem('multimart_refresh_token', newRefresh);
            if (user) localStorage.setItem('multimart_user', JSON.stringify(user));
            isRefreshing = false;
            onTokenRefreshed(newToken);
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          }
        } catch (refreshErr) {
          isRefreshing = false;
          onTokenRefreshed(null);
          clearAuthSession();
        }
      } else if (localStorage.getItem('multimart_token')) {
        clearAuthSession();
      }
    }

    const errorData = error.response ? error.response.data : null;
    let message = 'Có lỗi xảy ra, vui lòng thử lại sau';
    let code = 9999;

    if (errorData) {
      message = errorData.message || message;
      code = errorData.code || (status || 9999);
    }
    return Promise.reject({ code, message, original: error });
  }
);

// Danh mục các API dịch vụ
export const authApi = {
  login: (credentials) => apiClient.post('/api/v1/auth/login', credentials),
  register: (userData) => apiClient.post('/api/v1/auth/register', userData),
  refresh: (refreshToken) => apiClient.post('/api/v1/auth/refresh', { refreshToken }),
  getCurrentUser: () => apiClient.get('/api/v1/auth/me'),
  updateProfile: (data) => apiClient.put('/api/v1/auth/me', data),
  changePassword: (data) => apiClient.post('/api/v1/auth/change-password', data),
  deleteAccount: (password) => apiClient.delete('/api/v1/auth/me', { data: { password } }),
};

export const addressApi = {
  getAll: () => apiClient.get('/api/v1/addresses'),
  create: (data) => apiClient.post('/api/v1/addresses', data),
  update: (id, data) => apiClient.put(`/api/v1/addresses/${id}`, data),
  setDefault: (id) => apiClient.patch(`/api/v1/addresses/${id}/default`),
  remove: (id) => apiClient.delete(`/api/v1/addresses/${id}`),
};

export const reviewApi = {
  getForProduct: (productId) => apiClient.get(`/api/v1/products/${productId}/reviews`),
  submit: (productId, data) => apiClient.post(`/api/v1/products/${productId}/reviews`, data),
};

export const voucherApi = {
  getActive: () => apiClient.get('/api/v1/vouchers/active'),
  preview: (data) => apiClient.post('/api/v1/vouchers/preview', data),
};

export const paymentApi = {
  checkout: (data) => apiClient.post('/api/v1/payments/checkout', data),
  getQrInfo: (orderType, orderId, provider = 'VNPAY') =>
    apiClient.get(`/api/v1/payments/qr-info?orderType=${orderType}&orderId=${orderId}&provider=${provider}`),
  checkStatus: (orderType, orderId) =>
    apiClient.get(`/api/v1/payments/status?orderType=${orderType}&orderId=${orderId}`),
  simulateBankTransfer: (data) => apiClient.post('/api/v1/payments/simulate-bank-transfer', data),
  getMyHistory: () => apiClient.get('/api/v1/payments/my-history'),
};

export const fileApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/api/v1/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const categoryApi = {
  getAll: () => apiClient.get('/api/v1/categories'),
  create: (data) => apiClient.post('/api/v1/categories', data),
  update: (id, data) => apiClient.put(`/api/v1/categories/${id}`, data),
  remove: (id) => apiClient.delete(`/api/v1/categories/${id}`),
};

export const productApi = {
  getProducts: ({ categoryId = null, page = 0, size = 12, search = '', sortBy = 'createdAt', direction = 'desc' } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
      sortBy,
      direction,
    });
    if (categoryId) {
      params.set('categoryId', String(categoryId));
    }
    if (search && search.trim()) {
      params.set('search', search.trim());
    }
    return apiClient.get(`/api/v1/products?${params.toString()}`);
  },
  getProductById: (id) => apiClient.get(`/api/v1/products/${id}`),
  createProduct: (data) => apiClient.post('/api/v1/products', data),
  updateProduct: (id, data) => apiClient.put(`/api/v1/products/${id}`, data),
  deleteProduct: (id) => apiClient.delete(`/api/v1/products/${id}`),
};

export const cartApi = {
  getCart: () => apiClient.get('/api/v1/cart'),
  addItem: (productId, quantity = 1) => apiClient.post('/api/v1/cart/items', { productId, quantity }),
  updateItem: (productId, quantity) => apiClient.put(`/api/v1/cart/items/${productId}`, { quantity }),
  removeItem: (productId) => apiClient.delete(`/api/v1/cart/items/${productId}`),
  clearCart: () => apiClient.delete('/api/v1/cart'),
};

export const regularOrderApi = {
  createOrder: (payload) => apiClient.post('/api/v1/orders', payload),
  getMyOrders: (page = 0, size = 20) => apiClient.get(`/api/v1/orders/my-orders?page=${page}&size=${size}`),
  getById: (id) => apiClient.get(`/api/v1/orders/${id}`),
  cancelOrder: (id) => apiClient.post(`/api/v1/orders/${id}/cancel`),
  cancelShipment: (orderId, shipmentId) => apiClient.post(`/api/v1/orders/${orderId}/shipments/${shipmentId}/cancel`),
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

export default apiClient;
