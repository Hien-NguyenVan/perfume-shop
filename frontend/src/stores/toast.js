/**
 * Toast Store - Quản lý thông báo toast
 * Hiển thị các thông báo ngắn cho người dùng (success, error, warning, info)
 */

import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', {
  // =============================================
  // STATE - Danh sách toast đang hiển thị
  // =============================================
  state: () => ({
    toasts: []  // Mảng các toast { id, type, message, duration }
  }),

  // =============================================
  // ACTIONS - Các hành động với toast
  // =============================================
  actions: {
    /**
     * Thêm toast mới
     * @param {Object} toast - { type, message, duration }
     */
    add(toast) {
      const id = Date.now()  // Tạo ID unique bằng timestamp
      this.toasts.push({
        id,
        ...toast
      })

      // Tự động xóa toast sau khoảng thời gian duration
      setTimeout(() => {
        this.remove(id)
      }, toast.duration || 3000)
    },

    /**
     * Xóa toast theo ID
     * @param {number} id - ID của toast cần xóa
     */
    remove(id) {
      const index = this.toasts.findIndex(t => t.id === id)
      if (index > -1) {
        this.toasts.splice(index, 1)
      }
    },

    // =============================================
    // SHORTHAND METHODS - Các method tiện lợi
    // =============================================

    /**
     * Hiển thị toast thành công (màu xanh)
     */
    success(message, duration = 3000) {
      this.add({ type: 'success', message, duration })
    },

    /**
     * Hiển thị toast lỗi (màu đỏ)
     */
    error(message, duration = 4000) {
      this.add({ type: 'error', message, duration })
    },

    /**
     * Hiển thị toast cảnh báo (màu vàng)
     */
    warning(message, duration = 3500) {
      this.add({ type: 'warning', message, duration })
    },

    /**
     * Hiển thị toast thông tin (màu xanh dương)
     */
    info(message, duration = 3000) {
      this.add({ type: 'info', message, duration })
    }
  }
})
