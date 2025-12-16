<!--
  App.vue - Root Component của ứng dụng Vue
  Định nghĩa layout chính và các component toàn cục
-->
<template>
  <div id="app">
    <!-- Header cho trang người dùng (ẩn ở trang admin) -->
    <Header v-if="!isAdminRoute" />

    <!-- Sidebar cho trang admin (chỉ hiện khi đã đăng nhập và là admin) -->
    <AdminSidebar v-if="isAdminRoute && isAuthenticated && isAdmin" />

    <!-- Main content area -->
    <main :class="{ 'admin-main': isAdminRoute }">
      <router-view />
    </main>

    <!-- Footer cho trang người dùng (ẩn ở trang admin) -->
    <Footer v-if="!isAdminRoute" />

    <!-- Toast notifications - Hiển thị thông báo toàn cục -->
    <Toast />

    <!-- Chat Widget - Widget chat hỗ trợ (chỉ hiện ở trang người dùng) -->
    <ChatWidget v-if="!isAdminRoute" />
  </div>
</template>

<script setup>
/**
 * Script Setup cho App.vue
 * - Xác định layout dựa trên route hiện tại
 * - Kiểm tra trạng thái đăng nhập
 */

import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Import các components
import Header from '@/components/common/Header.vue'
import Footer from '@/components/common/Footer.vue'
import AdminSidebar from '@/components/admin/AdminSidebar.vue'
import Toast from '@/components/common/Toast.vue'
import ChatWidget from '@/components/chat/ChatWidget.vue'

const route = useRoute()
const authStore = useAuthStore()

// Computed: Kiểm tra có đang ở trang admin không
const isAdminRoute = computed(() => route.path.startsWith('/admin'))

// Computed: Kiểm tra đã đăng nhập chưa
const isAuthenticated = computed(() => authStore.isAuthenticated)

// Computed: Kiểm tra có phải admin không
const isAdmin = computed(() => authStore.isAdmin)
</script>

<style scoped>
/* Container chính của app */
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Main content mặc định */
main {
  flex: 1;
}

/* Main content cho trang admin (có margin-left để chừa chỗ cho sidebar) */
.admin-main {
  margin-left: 250px;
  padding: var(--space-6);
  background-color: var(--bg-secondary);
  min-height: 100vh;
}

/* Responsive cho mobile */
@media (max-width: 768px) {
  .admin-main {
    margin-left: 0;
    padding: var(--space-4);
  }
}
</style>
