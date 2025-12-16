<!--
  AuthCallback.vue - Trang callback xử lý OAuth (Google/Facebook)
  Nhận token từ query params và thiết lập session
-->
<template>
  <div class="auth-callback">
    <div class="callback-content">
      <div v-if="error" class="error-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <h2>Đăng nhập thất bại</h2>
        <p>{{ errorMessage }}</p>
        <router-link to="/login" class="btn btn-primary">Quay lại trang đăng nhập</router-link>
      </div>
      <div v-else class="loading-state">
        <div class="spinner-large"></div>
        <p>Đang xử lý đăng nhập...</p>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang AuthCallback
 * - Xử lý OAuth callback từ Google/Facebook
 * - Parse token và user data từ query params
 * - Thiết lập authentication state
 */
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { useCartStore } from '@/stores/cart'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const toastStore = useToastStore()
const cartStore = useCartStore()

const error = ref(false)
const errorMessage = ref('')

onMounted(async () => {
  try {
    const { token, user, error: errorParam } = route.query

    // Check for error from backend
    if (errorParam) {
      error.value = true
      errorMessage.value = getErrorMessage(errorParam)
      return
    }

    // Validate token and user data
    if (!token || !user) {
      error.value = true
      errorMessage.value = 'Thiếu thông tin xác thực'
      return
    }

    // Parse user data
    let userData
    try {
      userData = JSON.parse(user)
    } catch (e) {
      error.value = true
      errorMessage.value = 'Dữ liệu người dùng không hợp lệ'
      return
    }

    // Set auth data in store
    authStore.setAuthData(token, userData)

    // Fetch cart for the logged in user
    await cartStore.fetchCart()

    // Show success message
    toastStore.success('Đăng nhập thành công!')

    // Redirect to home or intended page
    const redirect = route.query.redirect || '/'
    router.replace(redirect)
  } catch (err) {
    console.error('Auth callback error:', err)
    error.value = true
    errorMessage.value = 'Có lỗi xảy ra khi xử lý đăng nhập'
  }
})

const getErrorMessage = (errorCode) => {
  const messages = {
    google_auth_failed: 'Xác thực Google thất bại. Vui lòng thử lại.',
    facebook_auth_failed: 'Xác thực Facebook thất bại. Vui lòng thử lại.',
    server_error: 'Lỗi server. Vui lòng thử lại sau.',
    access_denied: 'Bạn đã từ chối quyền truy cập.'
  }
  return messages[errorCode] || 'Có lỗi xảy ra. Vui lòng thử lại.'
}
</script>

<style scoped>
.auth-callback {
  min-height: calc(100vh - var(--header-height));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8);
  background-color: var(--bg-secondary);
}

.callback-content {
  text-align: center;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

.spinner-large {
  width: 48px;
  height: 48px;
  border: 3px solid var(--gray-200);
  border-top-color: var(--primary-600);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  color: var(--text-secondary);
  font-size: var(--text-base);
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

.error-state svg {
  color: var(--error);
}

.error-state h2 {
  font-size: var(--text-xl);
  color: var(--text-primary);
}

.error-state p {
  color: var(--text-secondary);
  margin-bottom: var(--space-4);
}
</style>
