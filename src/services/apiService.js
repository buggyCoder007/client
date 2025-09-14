import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API service methods
const apiService = {
  // Auth endpoints
  register: (userData) => api.post('/api/users/register', userData),
  login: (userData) => api.post('/api/users/login', userData),
  
  // Product endpoints
  getProducts: () => api.get('/api/products'),
  getProduct: (id) => api.get(`/api/products/${id}`),
  createProduct: (productData) => api.post('/api/products', productData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateProduct: (id, productData) => api.put(`/api/products/${id}`, productData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteProduct: (id) => api.delete(`/api/products/${id}`),
  
  // Cart endpoints
  getCart: () => api.get('/api/cart'),
  addToCart: (productId, quantity = 1) => api.post('/api/cart', { productId, quantity }),
  removeFromCart: (productId) => api.delete(`/api/cart/${productId}`),
  
  // Wishlist endpoints
  getWishlist: () => api.get('/api/wishlist'),
  addToWishlist: (productId) => api.post('/api/wishlist', { productId }),
  removeFromWishlist: (productId) => api.delete(`/api/wishlist/${productId}`),
  
  // Order endpoints
  createOrder: (orderData) => api.post('/api/orders', orderData),
  getUserOrders: () => api.get('/api/orders'),
  
  // User endpoints (Admin)
  getAllUsers: () => api.get('/api/users/all'),
  createUser: (userData) => api.post('/api/users', userData),
};

export default apiService;
