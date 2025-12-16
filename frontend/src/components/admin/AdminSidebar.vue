<!--
  AdminSidebar.vue - Sidebar điều hướng cho trang Admin
  Hiển thị các menu quản lý với badge thông báo
-->
<template>
  <aside class="sidebar">
    <!-- Logo và tiêu đề -->
    <div class="sidebar-header">
      <router-link to="/admin" class="sidebar-logo">
        <span class="logo-text">Admin Panel</span>
      </router-link>
    </div>

    <!-- Menu điều hướng -->
    <nav class="sidebar-nav">
      <!-- Dashboard -->
      <router-link to="/admin" class="nav-item" :class="{ active: isActive('/admin', true) }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect width="7" height="9" x="3" y="3" rx="1"/>
          <rect width="7" height="5" x="14" y="3" rx="1"/>
          <rect width="7" height="9" x="14" y="12" rx="1"/>
          <rect width="7" height="5" x="3" y="16" rx="1"/>
        </svg>
        <span>Dashboard</span>
      </router-link>

      <!-- Quản lý sản phẩm -->
      <router-link to="/admin/products" class="nav-item" :class="{ active: isActive('/admin/products') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="m7.5 4.27 9 5.15"/>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
          <path d="m3.3 7 8.7 5 8.7-5"/>
          <path d="M12 22V12"/>
        </svg>
        <span>Sản phẩm</span>
      </router-link>

      <!-- Quản lý danh mục -->
      <router-link to="/admin/categories" class="nav-item" :class="{ active: isActive('/admin/categories') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/>
          <path d="M7 7h.01"/>
        </svg>
        <span>Danh mục</span>
      </router-link>

      <!-- Quản lý đơn hàng với badge số đơn chờ xử lý -->
      <router-link to="/admin/orders" class="nav-item" :class="{ active: isActive('/admin/orders') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16 3h5v5"/>
          <path d="M8 3H3v5"/>
          <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/>
          <path d="m15 9 6-6"/>
        </svg>
        <span>Đơn hàng</span>
        <span v-if="pendingOrders > 0" class="badge">{{ pendingOrders }}</span>
      </router-link>

      <!-- Quản lý người dùng (chỉ Admin mới có quyền) -->
      <router-link v-if="isAdmin" to="/admin/users" class="nav-item" :class="{ active: isActive('/admin/users') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        <span>Người dùng</span>
      </router-link>

      <!-- Quản lý voucher -->
      <router-link to="/admin/vouchers" class="nav-item" :class="{ active: isActive('/admin/vouchers') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>
          <path d="M13 5v2"/>
          <path d="M13 17v2"/>
          <path d="M13 11v2"/>
        </svg>
        <span>Voucher</span>
      </router-link>

      <!-- Quản lý banner (chỉ Admin) -->
      <router-link v-if="isAdmin" to="/admin/banners" class="nav-item" :class="{ active: isActive('/admin/banners') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
        <span>Banner</span>
      </router-link>

      <!-- Thống kê -->
      <router-link to="/admin/statistics" class="nav-item" :class="{ active: isActive('/admin/statistics') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" x2="12" y1="20" y2="10"/>
          <line x1="18" x2="18" y1="20" y2="4"/>
          <line x1="6" x2="6" y1="20" y2="16"/>
        </svg>
        <span>Thống kê</span>
      </router-link>

      <!-- Quản lý chat với badge số chat đang chờ -->
      <router-link to="/admin/chat" class="nav-item" :class="{ active: isActive('/admin/chat') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <span>Chat</span>
        <span v-if="waitingChats > 0" class="badge">{{ waitingChats }}</span>
      </router-link>
    </nav>

    <!-- Footer với link về trang chủ và đăng xuất -->
    <div class="sidebar-footer">
      <router-link to="/" class="nav-item">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        <span>Về trang chủ</span>
      </router-link>

      <button @click="handleLogout" class="nav-item logout">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" x2="9" y1="12" y2="12"/>
        </svg>
        <span>Đăng xuất</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
/**
 * Script Setup cho AdminSidebar component
 * Quản lý navigation và hiển thị badges thông báo
 */
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { statsAPI, chatAPI } from '@/services/api'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// Kiểm tra role Admin
const isAdmin = computed(() => authStore.isAdmin)

// State cho badges
const pendingOrders = ref(0)    // Số đơn hàng chờ xử lý
const waitingChats = ref(0)     // Số chat đang chờ nhân viên

/**
 * Kiểm tra route có active không
 * @param {string} path - Path cần kiểm tra
 * @param {boolean} exact - So sánh chính xác hay startsWith
 */
const isActive = (path, exact = false) => {
  if (exact) {
    return route.path === path
  }
  return route.path.startsWith(path)
}

/**
 * Xử lý đăng xuất
 */
const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

/**
 * Fetch số đơn hàng đang chờ xử lý
 */
const fetchPendingOrders = async () => {
  try {
    const response = await statsAPI.getOrdersByStatus()
    pendingOrders.value = response.data.pending || 0
  } catch (error) {
    console.error('Fetch pending orders error:', error)
  }
}

/**
 * Fetch số chat đang chờ nhân viên
 */
const fetchWaitingChats = async () => {
  try {
    const response = await chatAPI.getWaitingCount()
    waitingChats.value = response.count || 0
  } catch (error) {
    console.error('Fetch waiting chats error:', error)
  }
}

// Lifecycle hooks
onMounted(() => {
  fetchPendingOrders()
  fetchWaitingChats()

  // Auto refresh waiting chats mỗi 30 giây
  setInterval(fetchWaitingChats, 30000)
})
</script>

<style scoped>
/* Sidebar container - Fixed bên trái */
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: var(--sidebar-width);
  height: 100vh;
  background-color: var(--gray-900);
  display: flex;
  flex-direction: column;
  z-index: var(--z-fixed);
}

/* Header với logo */
.sidebar-header {
  padding: var(--space-6);
  border-bottom: 1px solid var(--gray-800);
}

.sidebar-logo {
  text-decoration: none;
}

.logo-text {
  font-family: var(--font-heading);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-inverse);
}

/* Navigation area */
.sidebar-nav {
  flex: 1;
  padding: var(--space-4);
  overflow-y: auto;
}

/* Menu item */
.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  margin-bottom: var(--space-1);
  border-radius: var(--radius-md);
  color: var(--gray-400);
  text-decoration: none;
  font-size: var(--text-sm);
  transition: all var(--transition-fast);
  cursor: pointer;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

/* Hover state */
.nav-item:hover {
  background-color: var(--gray-800);
  color: var(--text-inverse);
}

/* Active state - Menu đang được chọn */
.nav-item.active {
  background-color: var(--primary-600);
  color: var(--text-inverse);
}

/* Badge thông báo */
.nav-item .badge {
  margin-left: auto;
  min-width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--error);
  color: white;
  font-size: 11px;
  font-weight: var(--font-bold);
  border-radius: var(--radius-full);
}

/* Footer */
.sidebar-footer {
  padding: var(--space-4);
  border-top: 1px solid var(--gray-800);
}

/* Logout button hover - Màu đỏ */
.logout:hover {
  background-color: var(--error-dark);
  color: var(--text-inverse);
}

/* Responsive - Ẩn sidebar trên mobile */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform var(--transition-normal);
  }

  .sidebar.open {
    transform: translateX(0);
  }
}
</style>
