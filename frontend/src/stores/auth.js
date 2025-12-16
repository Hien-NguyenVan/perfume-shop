/**
 * Auth Store - Quản lý trạng thái xác thực người dùng
 * Sử dụng Pinia để quản lý state toàn cục
 */

import { defineStore } from 'pinia'
import { authAPI } from '@/services/api'
import { useCartStore } from './cart'

export const useAuthStore = defineStore('auth', {
  // =============================================
  // STATE - Trạng thái của store
  // =============================================
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,  // Thông tin user từ localStorage
    token: localStorage.getItem('token') || null,            // JWT token
    loading: false                                            // Trạng thái đang xử lý
  }),

  // =============================================
  // GETTERS - Các computed properties
  // =============================================
  getters: {
    // Kiểm tra đã đăng nhập chưa
    isAuthenticated: (state) => !!state.token,

    // Kiểm tra có phải Admin không
    isAdmin: (state) => state.user?.role === 'admin',

    // Kiểm tra có phải Staff hoặc Admin không (có quyền quản trị)
    isStaff: (state) => state.user?.role === 'staff' || state.user?.role === 'admin',

    // Lấy role của user
    userRole: (state) => state.user?.role || 'user',

    // Lấy tên user
    userName: (state) => state.user?.name || ''
  },

  // =============================================
  // ACTIONS - Các hành động thay đổi state
  // =============================================
  actions: {
    /**
     * Đăng nhập
     * @param {string} email - Email người dùng
     * @param {string} password - Mật khẩu
     */
    async login(email, password) {
      this.loading = true
      try {
        const response = await authAPI.login({ email, password })

        // Lưu token và thông tin user
        this.token = response.token
        this.user = response.user

        // Lưu vào localStorage để persist qua các phiên
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(response.user))

        // Tải giỏ hàng sau khi đăng nhập
        const cartStore = useCartStore()
        await cartStore.fetchCart()

        return response
      } finally {
        this.loading = false
      }
    },

    /**
     * Đăng ký tài khoản mới
     * @param {Object} userData - Thông tin đăng ký (name, email, password, phone)
     */
    async register(userData) {
      this.loading = true
      try {
        const response = await authAPI.register(userData)

        // Tự động đăng nhập sau khi đăng ký thành công
        this.token = response.token
        this.user = response.user

        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(response.user))

        return response
      } finally {
        this.loading = false
      }
    },

    /**
     * Đăng xuất
     * Xóa token, user và giỏ hàng
     */
    logout() {
      this.token = null
      this.user = null

      // Xóa khỏi localStorage
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      // Xóa giỏ hàng
      const cartStore = useCartStore()
      cartStore.clearLocalCart()
    },

    /**
     * Lấy thông tin user hiện tại từ server
     * Dùng để refresh thông tin hoặc kiểm tra token còn hợp lệ
     */
    async fetchUser() {
      if (!this.token) return null

      try {
        const response = await authAPI.getMe()
        this.user = response.user
        localStorage.setItem('user', JSON.stringify(response.user))
        return response.user
      } catch (error) {
        // Token không hợp lệ, đăng xuất
        this.logout()
        return null
      }
    },

    /**
     * Cập nhật thông tin profile
     * @param {Object} data - Dữ liệu cập nhật (name, phone, address)
     */
    async updateProfile(data) {
      this.loading = true
      try {
        const response = await authAPI.updateProfile(data)
        this.user = response.user
        localStorage.setItem('user', JSON.stringify(response.user))
        return response
      } finally {
        this.loading = false
      }
    },

    /**
     * Đổi mật khẩu
     * @param {Object} data - { currentPassword, newPassword }
     */
    async changePassword(data) {
      this.loading = true
      try {
        const response = await authAPI.changePassword(data)
        return response
      } finally {
        this.loading = false
      }
    },

    /**
     * Set dữ liệu auth (dùng cho OAuth callback)
     * @param {string} token - JWT token
     * @param {Object} user - Thông tin user
     */
    setAuthData(token, user) {
      this.token = token
      this.user = user

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    },

    /**
     * Khởi tạo auth state
     * Gọi khi app khởi động để kiểm tra token
     */
    async init() {
      if (this.token) {
        await this.fetchUser()
      }
    }
  }
})
