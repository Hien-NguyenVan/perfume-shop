<!--
  Pagination.vue - Component phân trang
  Hiển thị các nút chuyển trang với logic smart display (hiện số trang thông minh)
-->
<template>
  <div v-if="totalPages > 1" class="pagination">
    <!-- Nút Previous -->
    <button
      class="pagination-btn"
      :disabled="currentPage === 1"
      @click="changePage(currentPage - 1)"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m15 18-6-6 6-6"/>
      </svg>
    </button>

    <!-- Các nút số trang -->
    <template v-for="page in displayedPages" :key="page">
      <!-- Dấu ... khi skip trang -->
      <span v-if="page === '...'" class="pagination-ellipsis">...</span>
      <!-- Nút số trang -->
      <button
        v-else
        class="pagination-btn"
        :class="{ active: page === currentPage }"
        @click="changePage(page)"
      >
        {{ page }}
      </button>
    </template>

    <!-- Nút Next -->
    <button
      class="pagination-btn"
      :disabled="currentPage === totalPages"
      @click="changePage(currentPage + 1)"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m9 18 6-6-6-6"/>
      </svg>
    </button>
  </div>
</template>

<script setup>
/**
 * Script Setup cho Pagination component
 * Tính toán các trang cần hiển thị một cách thông minh
 */
import { computed } from 'vue'

const props = defineProps({
  currentPage: {
    type: Number,
    required: true
  },
  totalPages: {
    type: Number,
    required: true
  },
  maxVisible: {
    type: Number,
    default: 5  // Số trang tối đa hiển thị
  }
})

const emit = defineEmits(['update:currentPage'])

/**
 * Tính toán các trang cần hiển thị
 * Logic: Luôn hiển thị trang 1, trang cuối, và các trang xung quanh trang hiện tại
 * Sử dụng '...' khi skip trang
 */
const displayedPages = computed(() => {
  const pages = []
  const total = props.totalPages
  const current = props.currentPage
  const max = props.maxVisible

  // Nếu tổng số trang <= maxVisible, hiển thị tất cả
  if (total <= max) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // Luôn hiển thị trang 1
    pages.push(1)

    // Thêm '...' nếu trang hiện tại > 3
    if (current > 3) {
      pages.push('...')
    }

    // Các trang xung quanh trang hiện tại
    const start = Math.max(2, current - 1)
    const end = Math.min(total - 1, current + 1)

    for (let i = start; i <= end; i++) {
      pages.push(i)
    }

    // Thêm '...' nếu trang hiện tại < total - 2
    if (current < total - 2) {
      pages.push('...')
    }

    // Luôn hiển thị trang cuối
    pages.push(total)
  }

  return pages
})

/**
 * Xử lý chuyển trang
 * Chỉ emit nếu trang hợp lệ và khác trang hiện tại
 */
const changePage = (page) => {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('update:currentPage', page)
  }
}
</script>

<style scoped>
/* Container */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-top: var(--space-6);
}

/* Nút pagination */
.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  padding: 0 var(--space-2);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

/* Hover state */
.pagination-btn:hover:not(:disabled):not(.active) {
  border-color: var(--primary-500);
  color: var(--primary-600);
}

/* Active state - Trang hiện tại */
.pagination-btn.active {
  background-color: var(--primary-600);
  border-color: var(--primary-600);
  color: white;
}

/* Disabled state */
.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Dấu ... */
.pagination-ellipsis {
  padding: 0 var(--space-2);
  color: var(--text-tertiary);
}
</style>
