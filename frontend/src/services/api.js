/**
 * API Service - Quản lý tất cả API calls
 * Sử dụng Axios với interceptors để xử lý token và errors
 */

import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import router from '@/router'

// =============================================
// TẠO AXIOS INSTANCE
// =============================================

// API URL: dùng biến môi trường khi deploy, fallback '/api' cho local dev
const API_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_URL,          // Base URL cho tất cả requests
  timeout: 30000,            // Timeout 30 giây
  headers: {
    'Content-Type': 'application/json'
  }
})

// =============================================
// REQUEST INTERCEPTOR
// Tự động gắn JWT token vào header
// =============================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// =============================================
// RESPONSE INTERCEPTOR
// Xử lý response và errors tập trung
// =============================================

api.interceptors.response.use(
  // Trả về data trực tiếp thay vì response object
  (response) => {
    return response.data
  },
  // Xử lý errors
  (error) => {
    const toastStore = useToastStore()

    if (error.response) {
      const { status, data } = error.response

      switch (status) {
        case 401:
          // Unauthorized - token hết hạn hoặc không hợp lệ
          const authStore = useAuthStore()
          authStore.logout()
          router.push({
            name: 'Login',
            query: { redirect: router.currentRoute.value.fullPath }
          })
          toastStore.error('Phiên đăng nhập đã hết hạn')
          break

        case 403:
          // Forbidden - không có quyền
          toastStore.error('Bạn không có quyền truy cập')
          break

        case 404:
          // Not Found
          toastStore.error(data.message || 'Không tìm thấy dữ liệu')
          break

        case 422:
          // Validation errors
          if (data.errors && Array.isArray(data.errors)) {
            data.errors.forEach(err => {
              toastStore.error(err.message)
            })
          } else {
            toastStore.error(data.message || 'Dữ liệu không hợp lệ')
          }
          break

        case 500:
          // Server Error
          toastStore.error('Lỗi server. Vui lòng thử lại sau')
          break

        default:
          toastStore.error(data.message || 'Có lỗi xảy ra')
      }
    } else if (error.request) {
      // Không nhận được response (network error)
      toastStore.error('Không thể kết nối đến server')
    } else {
      toastStore.error('Có lỗi xảy ra')
    }

    return Promise.reject(error)
  }
)

// =============================================
// API ENDPOINTS
// Nhóm các API theo chức năng
// =============================================

// Auth - Xác thực
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data)
}

// Category - Danh mục
export const categoryAPI = {
  getAll: (params) => api.get('/categories', { params }),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data) => api.put(`/categories/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/categories/${id}`)
}

// Product - Sản phẩm
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  search: (params) => api.get('/products/search', { params }),
  getFeatured: (limit) => api.get('/products/featured', { params: { limit } }),
  getBestSellers: (limit) => api.get('/products/best-sellers', { params: { limit } }),
  getBrands: () => api.get('/products/brands'),
  create: (data) => api.post('/products', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data) => {
    const isFormData = data instanceof FormData
    return api.put(`/products/${id}`, data, isFormData ? {
      headers: { 'Content-Type': 'multipart/form-data' }
    } : {})
  },
  delete: (id) => api.delete(`/products/${id}`)
}

// Cart - Giỏ hàng
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (data) => api.post('/cart', data),
  update: (itemId, data) => api.put(`/cart/${itemId}`, data),
  remove: (itemId) => api.delete(`/cart/${itemId}`),
  clear: () => api.delete('/cart')
}

// Order - Đơn hàng
export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id, data) => api.put(`/orders/${id}/cancel`, data),
  confirmDelivery: (id) => api.put(`/orders/${id}/confirm-delivery`),
  // Admin endpoints
  getAll: (params) => api.get('/orders/admin/all', { params }),
  updateStatus: (id, data) => api.put(`/orders/admin/${id}/status`, data)
}

// Review - Đánh giá
export const reviewAPI = {
  getByProduct: (productId, params) => api.get(`/reviews/product/${productId}`, { params }),
  getReviewableProducts: (orderId) => api.get(`/reviews/order/${orderId}/reviewable`),
  create: (productId, data) => api.post(`/reviews/product/${productId}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`)
}

// Wishlist - Yêu thích
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  add: (data) => api.post('/wishlist', data),
  remove: (productId) => api.delete(`/wishlist/${productId}`),
  check: (productId) => api.get(`/wishlist/check/${productId}`)
}

// Voucher - Mã giảm giá
export const voucherAPI = {
  getPublic: () => api.get('/vouchers/public'),
  check: (code, orderTotal) => api.get(`/vouchers/check/${code}`, { params: { orderTotal } }),
  getAll: (params) => api.get('/vouchers', { params }),
  getById: (id) => api.get(`/vouchers/${id}`),
  create: (data) => api.post('/vouchers', data),
  update: (id, data) => api.put(`/vouchers/${id}`, data),
  delete: (id) => api.delete(`/vouchers/${id}`)
}

// User - Quản lý người dùng (Admin)
export const userAPI = {
  getAll: (params) => api.get('/admin/users', { params }),
  getById: (id) => api.get(`/admin/users/${id}`),
  update: (id, data) => api.put(`/admin/users/${id}`, data),
  delete: (id) => api.delete(`/admin/users/${id}`)
}

// Stats - Thống kê (Admin)
export const statsAPI = {
  getOverview: () => api.get('/admin/stats/overview'),
  getRevenue: (params) => api.get('/admin/stats/revenue', { params }),
  getBestSellers: (params) => api.get('/admin/stats/best-sellers', { params }),
  getOrdersByStatus: () => api.get('/admin/stats/orders-by-status'),
  getRecentOrders: (params) => api.get('/admin/stats/recent-orders', { params }),
  getRevenueByCategory: () => api.get('/admin/stats/revenue-by-category'),
  getRevenueByBrand: () => api.get('/admin/stats/revenue-by-brand'),
  getAlerts: () => api.get('/admin/stats/alerts'),
  getCustomerStats: () => api.get('/admin/stats/customers'),
  getSlowProducts: (params) => api.get('/admin/stats/slow-products', { params }),
  getVoucherStats: () => api.get('/admin/stats/vouchers')
}

// Banner - Quảng cáo
export const bannerAPI = {
  // Public - lấy banner đang hiển thị
  getActive: () => api.get('/banners/active'),
  // Admin - CRUD chiến dịch
  getAll: () => api.get('/banners'),
  getById: (id) => api.get(`/banners/${id}`),
  create: (data) => api.post('/banners', data),
  update: (id, data) => api.put(`/banners/${id}`, data),
  delete: (id) => api.delete(`/banners/${id}`),
  toggle: (id) => api.put(`/banners/${id}/toggle`),
  // Admin - Quản lý ảnh trong chiến dịch
  addImage: (campaignId, data) => api.post(`/banners/${campaignId}/images`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateImage: (campaignId, imageId, data) => api.put(`/banners/${campaignId}/images/${imageId}`, data),
  deleteImage: (campaignId, imageId) => api.delete(`/banners/${campaignId}/images/${imageId}`),
  reorderImages: (campaignId, imageIds) => api.put(`/banners/${campaignId}/reorder`, { imageIds })
}

// Chat - Hỗ trợ khách hàng
export const chatAPI = {
  // Khách hàng
  getConversation: () => api.get('/chat/conversation'),
  sendMessage: (data) => api.post('/chat/send', data),
  requestStaff: () => api.post('/chat/request-staff'),
  closeConversation: () => api.post('/chat/close'),
  markAsRead: () => api.post('/chat/mark-read'),
  // Staff/Admin
  getAllConversations: (params) => api.get('/chat/admin/conversations', { params }),
  getConversationById: (id) => api.get(`/chat/admin/conversations/${id}`),
  acceptConversation: (id) => api.post(`/chat/admin/conversations/${id}/accept`),
  staffSendMessage: (id, data) => api.post(`/chat/admin/conversations/${id}/send`, data),
  staffCloseConversation: (id) => api.post(`/chat/admin/conversations/${id}/close`),
  staffMarkAsRead: (id) => api.post(`/chat/admin/conversations/${id}/mark-read`),
  getWaitingCount: () => api.get('/chat/admin/waiting-count')
}

// Payment - Thanh toán VNPay
export const paymentAPI = {
  createVnpayUrl: (data) => api.post('/payment/create-vnpay-url', data),
  checkStatus: (orderId) => api.get(`/payment/check-status/${orderId}`)
}

export default api
