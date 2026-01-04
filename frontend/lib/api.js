import axios from 'axios';

// API base URL - defaults to localhost for development
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Automatically add auth token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle unauthorized errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If unauthorized, clear all user data and redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('auth-storage');
      localStorage.removeItem('cart-storage');
      localStorage.removeItem('wishlist-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ============================================
// Authentication APIs
// ============================================
export const authAPI = {
  firebaseAuth: (data) => api.post('/auth/firebase-auth', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ============================================
// Product APIs
// ============================================
export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// ============================================
// Price APIs
// ============================================
export const pricesAPI = {
  getLive: () => api.get('/prices/live'),
  calculate: (data) => api.post('/prices/calculate', data),
};

// ============================================
// Shopping Cart APIs
// ============================================
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (data) => api.post('/cart/add', data),
  update: (data) => api.put('/cart/update', data),
  remove: (productId) => api.delete(`/cart/remove/${productId}`),
  clear: () => api.delete('/cart/clear'),
};

// ============================================
// Wishlist APIs
// ============================================
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  add: (productId) => api.post('/wishlist/add', { productId }),
  remove: (productId) => api.delete(`/wishlist/remove/${productId}`),
};

// ============================================
// Order APIs
// ============================================
export const ordersAPI = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
};

// ============================================
// Payment APIs (Stripe & Razorpay)
// ============================================
export const paymentAPI = {
  createStripeIntent: (amount) => api.post('/payment/stripe/create-intent', { amount }),
  verifyStripe: (paymentIntentId) => api.post('/payment/stripe/verify', { paymentIntentId }),
  createRazorpayOrder: (amount) => api.post('/payment/razorpay/create-order', { amount }),
  verifyRazorpay: (data) => api.post('/payment/razorpay/verify', data),
};

// ============================================
// Admin APIs
// ============================================
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllProducts: (params) => api.get('/admin/products', { params }),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  getAllOrders: (params) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  updatePrices: () => api.post('/admin/prices/update'),
};

