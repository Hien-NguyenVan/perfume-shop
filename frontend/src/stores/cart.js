/**
 * Cart Store - Quản lý giỏ hàng
 * Hỗ trợ cả guest (localStorage) và user đã đăng nhập (server)
 */

import { defineStore } from 'pinia'
import { cartAPI } from '@/services/api'
import { useAuthStore } from './auth'

export const useCartStore = defineStore('cart', {
  // =============================================
  // STATE - Trạng thái giỏ hàng
  // =============================================
  state: () => ({
    items: [],      // Danh sách sản phẩm trong giỏ
    loading: false  // Trạng thái đang xử lý
  }),

  // =============================================
  // GETTERS - Các computed properties
  // =============================================
  getters: {
    // Tổng số lượng sản phẩm trong giỏ
    totalItems: (state) => {
      return state.items.reduce((sum, item) => sum + item.quantity, 0)
    },

    // Tổng tiền hàng (chưa tính phí ship, voucher)
    subtotal: (state) => {
      return state.items.reduce((sum, item) => {
        // Ưu tiên giá sale nếu có
        const price = item.product?.salePrice && item.product.salePrice < item.product.price
          ? item.product.salePrice
          : item.product?.price || item.price
        return sum + (price * item.quantity)
      }, 0)
    },

    // Kiểm tra giỏ hàng trống
    isEmpty: (state) => state.items.length === 0
  },

  // =============================================
  // ACTIONS - Các hành động với giỏ hàng
  // =============================================
  actions: {
    /**
     * Tải giỏ hàng
     * - Nếu đã login: lấy từ server
     * - Nếu chưa login: lấy từ localStorage
     */
    async fetchCart() {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) {
        this.loadLocalCart()
        return
      }

      this.loading = true
      try {
        const response = await cartAPI.get()
        this.items = response.data.items || []
      } catch (error) {
        console.error('Fetch cart error:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * Thêm sản phẩm vào giỏ
     * @param {Object} product - Sản phẩm cần thêm
     * @param {number} quantity - Số lượng (mặc định 1)
     */
    async addItem(product, quantity = 1) {
      const authStore = useAuthStore()

      if (!authStore.isAuthenticated) {
        // Guest: lưu vào localStorage
        this.addLocalItem(product, quantity)
        return
      }

      // User đã login: gửi lên server
      this.loading = true
      try {
        const response = await cartAPI.add({
          productId: product._id,
          quantity
        })
        this.items = response.data.items || []
      } finally {
        this.loading = false
      }
    },

    /**
     * Cập nhật số lượng sản phẩm
     * @param {string} itemId - ID của item trong giỏ
     * @param {number} quantity - Số lượng mới
     */
    async updateQuantity(itemId, quantity) {
      const authStore = useAuthStore()

      if (!authStore.isAuthenticated) {
        this.updateLocalQuantity(itemId, quantity)
        return
      }

      this.loading = true
      try {
        const response = await cartAPI.update(itemId, { quantity })
        this.items = response.data.items || []
      } finally {
        this.loading = false
      }
    },

    /**
     * Xóa sản phẩm khỏi giỏ
     * @param {string} itemId - ID của item cần xóa
     */
    async removeItem(itemId) {
      const authStore = useAuthStore()

      if (!authStore.isAuthenticated) {
        this.removeLocalItem(itemId)
        return
      }

      this.loading = true
      try {
        const response = await cartAPI.remove(itemId)
        this.items = response.data.items || []
      } finally {
        this.loading = false
      }
    },

    /**
     * Xóa toàn bộ giỏ hàng
     */
    async clearCart() {
      const authStore = useAuthStore()

      if (!authStore.isAuthenticated) {
        this.clearLocalCart()
        return
      }

      this.loading = true
      try {
        await cartAPI.clear()
        this.items = []
      } finally {
        this.loading = false
      }
    },

    // =============================================
    // LOCAL CART - Giỏ hàng cho guest (chưa đăng nhập)
    // Lưu trữ trong localStorage
    // =============================================

    /**
     * Tải giỏ hàng từ localStorage
     */
    loadLocalCart() {
      const localCart = localStorage.getItem('cart')
      if (localCart) {
        this.items = JSON.parse(localCart)
      }
    },

    /**
     * Lưu giỏ hàng vào localStorage
     */
    saveLocalCart() {
      localStorage.setItem('cart', JSON.stringify(this.items))
    },

    /**
     * Thêm sản phẩm vào local cart
     */
    addLocalItem(product, quantity) {
      // Kiểm tra sản phẩm đã có trong giỏ chưa
      const existingIndex = this.items.findIndex(
        item => item.product?._id === product._id || item.productId === product._id
      )

      if (existingIndex > -1) {
        // Đã có: tăng số lượng
        this.items[existingIndex].quantity += quantity
      } else {
        // Chưa có: thêm mới
        this.items.push({
          _id: Date.now().toString(),  // Tạo ID tạm
          product,
          productId: product._id,
          quantity,
          price: product.salePrice && product.salePrice < product.price
            ? product.salePrice
            : product.price
        })
      }

      this.saveLocalCart()
    },

    /**
     * Cập nhật số lượng trong local cart
     */
    updateLocalQuantity(itemId, quantity) {
      const item = this.items.find(i => i._id === itemId)
      if (item) {
        item.quantity = quantity
        this.saveLocalCart()
      }
    },

    /**
     * Xóa item khỏi local cart
     */
    removeLocalItem(itemId) {
      this.items = this.items.filter(i => i._id !== itemId)
      this.saveLocalCart()
    },

    /**
     * Xóa toàn bộ local cart
     */
    clearLocalCart() {
      this.items = []
      localStorage.removeItem('cart')
    },

    /**
     * Đồng bộ local cart lên server sau khi đăng nhập
     * Merge giỏ hàng local với giỏ hàng trên server
     */
    async syncCartToServer() {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) return

      const localCart = JSON.parse(localStorage.getItem('cart') || '[]')

      // Thêm từng item vào server
      for (const item of localCart) {
        try {
          await cartAPI.add({
            productId: item.product?._id || item.productId,
            quantity: item.quantity
          })
        } catch (error) {
          console.error('Sync cart error:', error)
        }
      }

      // Xóa local cart và tải lại từ server
      localStorage.removeItem('cart')
      await this.fetchCart()
    }
  }
})
