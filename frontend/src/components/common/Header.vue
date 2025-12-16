<!--
  Header.vue - Component Header chính
  Chứa logo, search box, navigation và user menu
-->
<template>
  <header class="header">
    <div class="container">
      <div class="header-content">
        <!-- Logo -->
        <router-link to="/" class="logo">
          <img :src="`${API_URL}/uploads/logo.png`" alt="Perfume Shop" class="logo-image" />
        </router-link>

        <!-- Search Box với auto-suggest -->
        <div class="search-box" ref="searchBoxRef">
          <input
            type="text"
            v-model="searchQuery"
            @input="handleSearchInput"
            @keyup.enter="handleSearch"
            @focus="showSuggestions = searchQuery.trim() !== '' && searchSuggestions.length > 0"
            placeholder="Tìm kiếm sản phẩm..."
            class="search-input"
          />
          <button @click="handleSearch" class="search-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </button>

          <!-- Search Suggestions Dropdown - Gợi ý tìm kiếm -->
          <div v-if="showSuggestions && searchSuggestions.length > 0" class="search-suggestions">
            <router-link
              v-for="product in searchSuggestions"
              :key="product._id"
              :to="`/product/${product._id}`"
              class="suggestion-item"
              @click="closeSuggestions"
            >
              <img
                :src="getProductImage(product)"
                :alt="product.name"
                class="suggestion-image"
              />
              <div class="suggestion-info">
                <span class="suggestion-name">{{ product.name }}</span>
                <span class="suggestion-brand">{{ product.brand }}</span>
              </div>
              <span class="suggestion-price">{{ formatPrice(product.salePrice || product.price) }}</span>
            </router-link>
            <div class="suggestion-footer" @click="handleSearch">
              <span>Xem tất cả kết quả cho "{{ searchQuery }}"</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </div>
          </div>
        </div>

        <!-- Navigation - Menu điều hướng -->
        <nav class="nav">
          <!-- Dropdown danh mục -->
          <div class="nav-dropdown">
            <button class="nav-link">
              Danh mục
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </button>
            <div class="dropdown-menu">
              <router-link
                v-for="category in categories"
                :key="category._id"
                :to="`/category/${category.slug}`"
                class="dropdown-item"
              >
                {{ category.name }}
              </router-link>
            </div>
          </div>

          <!-- Icon Wishlist (chỉ hiện khi đã đăng nhập) -->
          <router-link to="/wishlist" class="nav-icon" v-if="isAuthenticated">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
          </router-link>

          <!-- Icon Giỏ hàng với badge số lượng -->
          <router-link to="/cart" class="nav-icon cart-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="8" cy="21" r="1"/>
              <circle cx="19" cy="21" r="1"/>
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
            </svg>
            <span v-if="cartCount > 0" class="cart-badge">{{ cartCount }}</span>
          </router-link>

          <!-- User Menu (khi đã đăng nhập) -->
          <div v-if="isAuthenticated" class="nav-dropdown">
            <button class="nav-link user-menu">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <span class="user-name">{{ userName }}</span>
            </button>
            <div class="dropdown-menu dropdown-right">
              <router-link to="/profile" class="dropdown-item">Tài khoản</router-link>
              <router-link to="/orders" class="dropdown-item">Đơn hàng</router-link>
              <router-link v-if="isStaff" to="/admin" class="dropdown-item">Quản trị</router-link>
              <hr class="dropdown-divider" />
              <button @click="handleLogout" class="dropdown-item">Đăng xuất</button>
            </div>
          </div>

          <!-- Links Đăng nhập/Đăng ký (khi chưa đăng nhập) -->
          <div v-else class="auth-links">
            <router-link to="/login" class="nav-link">Đăng nhập</router-link>
            <router-link to="/register" class="btn btn-primary btn-sm">Đăng ký</router-link>
          </div>
        </nav>

        <!-- Mobile menu button - Nút menu cho mobile -->
        <button @click="isMobileMenuOpen = !isMobileMenuOpen" class="mobile-menu-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="4" x2="20" y1="12" y2="12"/>
            <line x1="4" x2="20" y1="6" y2="6"/>
            <line x1="4" x2="20" y1="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Menu - Menu cho thiết bị di động -->
    <div v-if="isMobileMenuOpen" class="mobile-menu">
      <div class="mobile-menu-content">
        <router-link to="/" class="mobile-link" @click="isMobileMenuOpen = false">Trang chủ</router-link>
        <router-link
          v-for="category in categories"
          :key="category._id"
          :to="`/category/${category.slug}`"
          class="mobile-link"
          @click="isMobileMenuOpen = false"
        >
          {{ category.name }}
        </router-link>
        <hr />
        <router-link to="/cart" class="mobile-link" @click="isMobileMenuOpen = false">
          Giỏ hàng ({{ cartCount }})
        </router-link>
        <template v-if="isAuthenticated">
          <router-link to="/wishlist" class="mobile-link" @click="isMobileMenuOpen = false">Yêu thích</router-link>
          <router-link to="/orders" class="mobile-link" @click="isMobileMenuOpen = false">Đơn hàng</router-link>
          <router-link to="/profile" class="mobile-link" @click="isMobileMenuOpen = false">Tài khoản</router-link>
          <button @click="handleLogout" class="mobile-link">Đăng xuất</button>
        </template>
        <template v-else>
          <router-link to="/login" class="mobile-link" @click="isMobileMenuOpen = false">Đăng nhập</router-link>
          <router-link to="/register" class="mobile-link" @click="isMobileMenuOpen = false">Đăng ký</router-link>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup>
/**
 * Script Setup cho Header component
 * - Quản lý search với auto-suggest
 * - Hiển thị danh mục và giỏ hàng
 * - Xử lý đăng nhập/đăng xuất
 */

import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { categoryAPI, productAPI } from '@/services/api'

const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()

// State
const searchQuery = ref('')                // Query tìm kiếm
const categories = ref([])                 // Danh sách danh mục
const isMobileMenuOpen = ref(false)        // Trạng thái mobile menu
const searchSuggestions = ref([])          // Gợi ý tìm kiếm
const showSuggestions = ref(false)         // Hiển thị dropdown gợi ý
const searchBoxRef = ref(null)             // Ref cho search box
let searchTimeout = null                   // Timeout cho debounce search

// Computed properties
const isAuthenticated = computed(() => authStore.isAuthenticated)
const isStaff = computed(() => authStore.isStaff)
const userName = computed(() => authStore.userName)
const cartCount = computed(() => cartStore.totalItems)

// API URL từ environment
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/**
 * Lấy URL hình ảnh sản phẩm
 */
const getProductImage = (product) => {
  if (product.images && product.images.length > 0) {
    const img = product.images[0]
    if (img.startsWith('http')) return img
    return `${API_URL}${img}`
  }
  return '/placeholder-product.png'
}

/**
 * Format giá tiền VND
 */
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

/**
 * Xử lý input search với debounce
 * Gọi API search sau 300ms không gõ
 */
const handleSearchInput = () => {
  if (searchTimeout) clearTimeout(searchTimeout)

  if (!searchQuery.value.trim()) {
    searchSuggestions.value = []
    showSuggestions.value = false
    return
  }

  searchTimeout = setTimeout(async () => {
    try {
      const response = await productAPI.search({ q: searchQuery.value, limit: 5 })
      searchSuggestions.value = response.data || []
      showSuggestions.value = searchSuggestions.value.length > 0
    } catch (error) {
      console.error('Search suggestions error:', error)
      searchSuggestions.value = []
    }
  }, 300)
}

/**
 * Đóng dropdown gợi ý
 */
const closeSuggestions = () => {
  showSuggestions.value = false
  searchQuery.value = ''
}

/**
 * Xử lý click outside để đóng suggestions
 */
const handleClickOutside = (event) => {
  if (searchBoxRef.value && !searchBoxRef.value.contains(event.target)) {
    showSuggestions.value = false
  }
}

/**
 * Xử lý submit search
 */
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    showSuggestions.value = false
    router.push({ name: 'Search', query: { q: searchQuery.value } })
    searchQuery.value = ''
  }
}

/**
 * Xử lý đăng xuất
 */
const handleLogout = () => {
  authStore.logout()
  isMobileMenuOpen.value = false
  router.push('/')
}

/**
 * Fetch danh sách danh mục
 */
const fetchCategories = async () => {
  try {
    const response = await categoryAPI.getAll({ active: true })
    categories.value = response.data
  } catch (error) {
    console.error('Fetch categories error:', error)
  }
}

// Lifecycle hooks
onMounted(() => {
  fetchCategories()
  cartStore.fetchCart()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  if (searchTimeout) clearTimeout(searchTimeout)
})
</script>

<style scoped>
/* Header container - sticky khi scroll */
.header {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-light);
  height: var(--header-height);
}

.header-content {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  height: var(--header-height);
}

/* Logo */
.logo {
  display: flex;
  align-items: center;
  text-decoration: none;
}

.logo-image {
  height: 48px;
  width: auto;
  object-fit: contain;
}

/* Search Box */
.search-box {
  flex: 1;
  max-width: 500px;
  display: flex;
  position: relative;
}

.search-input {
  width: 100%;
  padding: var(--space-2) var(--space-4);
  padding-right: 44px;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-500);
}

.search-btn {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  padding: var(--space-2);
  color: var(--text-secondary);
}

.search-btn:hover {
  color: var(--primary-600);
}

/* Search Suggestions Dropdown */
.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-medium);
  border-top: none;
  border-radius: 0 0 var(--radius-md) var(--radius-md);
  box-shadow: var(--shadow-lg);
  z-index: var(--z-dropdown);
  max-height: 400px;
  overflow-y: auto;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  text-decoration: none;
  border-bottom: 1px solid var(--border-light);
  transition: background-color var(--transition-fast);
}

.suggestion-item:hover {
  background-color: var(--gray-50);
}

.suggestion-image {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.suggestion-info {
  flex: 1;
  min-width: 0;
}

.suggestion-name {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.suggestion-brand {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.suggestion-price {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--primary-600);
  white-space: nowrap;
}

.suggestion-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3);
  font-size: var(--text-sm);
  color: var(--primary-600);
  cursor: pointer;
  background-color: var(--gray-50);
}

.suggestion-footer:hover {
  background-color: var(--gray-100);
}

/* Navigation */
.nav {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  color: var(--text-primary);
  padding: var(--space-2);
  cursor: pointer;
}

.nav-link:hover {
  color: var(--primary-600);
}

.nav-icon {
  position: relative;
  padding: var(--space-2);
  color: var(--text-primary);
}

.nav-icon:hover {
  color: var(--primary-600);
}

/* Cart badge - Hiển thị số lượng sản phẩm */
.cart-badge {
  position: absolute;
  top: 0;
  right: 0;
  min-width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--error);
  color: white;
  font-size: 11px;
  font-weight: var(--font-bold);
  border-radius: var(--radius-full);
}

/* Dropdown menu */
.nav-dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 180px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: var(--space-2) 0;
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition: all var(--transition-fast);
  z-index: var(--z-dropdown);
}

.dropdown-right {
  left: auto;
  right: 0;
}

.nav-dropdown:hover .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: block;
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-primary);
  text-decoration: none;
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.dropdown-item:hover {
  background-color: var(--gray-50);
  color: var(--primary-600);
}

.dropdown-divider {
  margin: var(--space-2) 0;
  border: none;
  border-top: 1px solid var(--border-light);
}

.user-menu {
  gap: var(--space-2);
}

.user-name {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.auth-links {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

/* Mobile menu button */
.mobile-menu-btn {
  display: none;
  padding: var(--space-2);
}

/* Mobile menu */
.mobile-menu {
  display: none;
  position: absolute;
  top: var(--header-height);
  left: 0;
  right: 0;
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-light);
  box-shadow: var(--shadow-lg);
}

.mobile-menu-content {
  padding: var(--space-4);
}

.mobile-link {
  display: block;
  padding: var(--space-3) 0;
  font-size: var(--text-base);
  color: var(--text-primary);
  text-decoration: none;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.mobile-link:hover {
  color: var(--primary-600);
}

/* Responsive - Ẩn navigation desktop, hiện mobile menu */
@media (max-width: 768px) {
  .search-box {
    display: none;
  }

  .nav {
    display: none;
  }

  .mobile-menu-btn {
    display: block;
  }

  .mobile-menu {
    display: block;
  }
}
</style>
