<!--
  Profile.vue - Trang quản lý tài khoản cá nhân
  Tabs: Thông tin cá nhân, Đổi mật khẩu, Đơn hàng
-->
<template>
  <div class="profile-page">
    <div class="container py-6">
      <h1 class="page-title">Tài khoản của tôi</h1>

      <div class="profile-layout">
        <!-- Sidebar -->
        <aside class="profile-sidebar">
          <div class="user-info">
            <div class="user-avatar">
              {{ authStore.user?.name?.charAt(0).toUpperCase() || 'U' }}
            </div>
            <div class="user-name">{{ authStore.user?.name }}</div>
            <div class="user-email">{{ authStore.user?.email }}</div>
          </div>

          <nav class="profile-nav">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="['nav-item', { active: activeTab === tab.id }]"
            >
              <component :is="tab.icon" />
              {{ tab.label }}
            </button>
          </nav>
        </aside>

        <!-- Content -->
        <div class="profile-content">
          <!-- Profile Tab -->
          <div v-if="activeTab === 'profile'" class="tab-content">
            <div class="content-header">
              <h2 class="content-title">Thông tin cá nhân</h2>
              <button v-if="!editing" @click="startEdit" class="btn btn-outline btn-sm">
                Chỉnh sửa
              </button>
            </div>

            <form v-if="editing" @submit.prevent="saveProfile" class="profile-form">
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Họ và tên</label>
                  <input type="text" v-model="form.name" class="form-input" required />
                </div>

                <div class="form-group">
                  <label class="form-label">Số điện thoại</label>
                  <input type="tel" v-model="form.phone" class="form-input" />
                </div>

                <div class="form-group full-width">
                  <label class="form-label">Email</label>
                  <input type="email" :value="authStore.user?.email" class="form-input" disabled />
                  <span class="form-hint">Email không thể thay đổi</span>
                </div>

                <div class="form-group full-width">
                  <label class="form-label">Địa chỉ</label>
                  <input type="text" v-model="form.address.street" class="form-input" placeholder="Số nhà, tên đường" />
                </div>

                <div class="form-group">
                  <label class="form-label">Tỉnh/Thành phố</label>
                  <input type="text" v-model="form.address.city" class="form-input" />
                </div>

                <div class="form-group">
                  <label class="form-label">Quận/Huyện</label>
                  <input type="text" v-model="form.address.district" class="form-input" />
                </div>
              </div>

              <div class="form-actions">
                <button type="button" @click="cancelEdit" class="btn btn-outline">Hủy</button>
                <button type="submit" class="btn btn-primary" :disabled="saving">
                  {{ saving ? 'Đang lưu...' : 'Lưu thay đổi' }}
                </button>
              </div>
            </form>

            <div v-else class="profile-info">
              <div class="info-row">
                <span class="info-label">Họ và tên</span>
                <span class="info-value">{{ authStore.user?.name || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email</span>
                <span class="info-value">{{ authStore.user?.email || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Số điện thoại</span>
                <span class="info-value">{{ authStore.user?.phone || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Địa chỉ</span>
                <span class="info-value">{{ fullAddress || '-' }}</span>
              </div>
            </div>
          </div>

          <!-- Password Tab -->
          <div v-if="activeTab === 'password'" class="tab-content">
            <div class="content-header">
              <h2 class="content-title">Đổi mật khẩu</h2>
            </div>

            <form @submit.prevent="changePassword" class="password-form">
              <div class="form-group">
                <label class="form-label">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  v-model="passwordForm.currentPassword"
                  class="form-input"
                  required
                />
              </div>

              <div class="form-group">
                <label class="form-label">Mật khẩu mới</label>
                <input
                  type="password"
                  v-model="passwordForm.newPassword"
                  class="form-input"
                  required
                  minlength="6"
                />
                <span class="form-hint">Tối thiểu 6 ký tự</span>
              </div>

              <div class="form-group">
                <label class="form-label">Xác nhận mật khẩu mới</label>
                <input
                  type="password"
                  v-model="passwordForm.confirmPassword"
                  class="form-input"
                  required
                />
              </div>

              <button type="submit" class="btn btn-primary" :disabled="changingPassword">
                {{ changingPassword ? 'Đang xử lý...' : 'Đổi mật khẩu' }}
              </button>
            </form>
          </div>

          <!-- Orders Tab -->
          <div v-if="activeTab === 'orders'" class="tab-content">
            <div class="content-header">
              <h2 class="content-title">Đơn hàng của tôi</h2>
            </div>

            <Loading v-if="loadingOrders" />

            <div v-else-if="orders.length === 0" class="empty-orders">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              <p>Bạn chưa có đơn hàng nào</p>
              <router-link to="/" class="btn btn-primary">Mua sắm ngay</router-link>
            </div>

            <div v-else class="orders-list">
              <div v-for="order in orders" :key="order._id" class="order-card">
                <div class="order-header">
                  <div class="order-id">
                    <span class="label">Mã đơn:</span>
                    <span class="value">{{ order.orderCode }}</span>
                  </div>
                  <span :class="['order-status', `status-${order.status}`]">
                    {{ getStatusText(order.status) }}
                  </span>
                </div>

                <div class="order-items">
                  <div v-for="item in order.items.slice(0, 2)" :key="item.product" class="order-item">
                    <img :src="getItemImage(item)" :alt="item.name" />
                    <div class="item-info">
                      <span class="item-name">{{ item.name }}</span>
                      <span class="item-qty">x{{ item.quantity }}</span>
                    </div>
                    <span class="item-price">{{ formatPrice(item.price) }}</span>
                  </div>
                  <div v-if="order.items.length > 2" class="more-items">
                    +{{ order.items.length - 2 }} sản phẩm khác
                  </div>
                </div>

                <div class="order-footer">
                  <div class="order-total">
                    <span class="label">Tổng tiền:</span>
                    <span class="value">{{ formatPrice(order.total) }}</span>
                  </div>
                  <router-link :to="`/orders/${order._id}`" class="btn btn-outline btn-sm">
                    Xem chi tiết
                  </router-link>
                </div>
              </div>

              <Pagination
                v-if="totalOrderPages > 1"
                :current-page="orderPage"
                :total-pages="totalOrderPages"
                @update:currentPage="changeOrderPage"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang Profile
 * - Tab thông tin: Hiển thị và chỉnh sửa thông tin cá nhân
 * - Tab mật khẩu: Đổi mật khẩu
 * - Tab đơn hàng: Xem danh sách đơn hàng
 */
import { ref, computed, onMounted, h } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { authAPI, orderAPI } from '@/services/api'
import Loading from '@/components/common/Loading.vue'
import Pagination from '@/components/common/Pagination.vue'

const authStore = useAuthStore()
const toastStore = useToastStore()

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const activeTab = ref('profile')
const editing = ref(false)
const saving = ref(false)
const changingPassword = ref(false)
const loadingOrders = ref(false)
const orders = ref([])
const orderPage = ref(1)
const totalOrderPages = ref(0)

// Icons as render functions
const UserIcon = () => h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
  h('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
  h('circle', { cx: 12, cy: 7, r: 4 })
])

const LockIcon = () => h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
  h('rect', { x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 }),
  h('path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' })
])

const PackageIcon = () => h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
  h('line', { x1: 16.5, y1: 9.4, x2: 7.5, y2: 4.21 }),
  h('path', { d: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z' }),
  h('polyline', { points: '3.27 6.96 12 12.01 20.73 6.96' }),
  h('line', { x1: 12, y1: 22.08, x2: 12, y2: 12 })
])

const tabs = [
  { id: 'profile', label: 'Thông tin cá nhân', icon: UserIcon },
  { id: 'password', label: 'Đổi mật khẩu', icon: LockIcon },
  { id: 'orders', label: 'Đơn hàng', icon: PackageIcon }
]

const form = ref({
  name: '',
  phone: '',
  address: {
    street: '',
    city: '',
    district: ''
  }
})

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const fullAddress = computed(() => {
  const addr = authStore.user?.address
  if (!addr) return ''
  const parts = [addr.street, addr.district, addr.city].filter(Boolean)
  return parts.join(', ')
})

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const getItemImage = (item) => {
  if (item.image) {
    if (item.image.startsWith('http')) return item.image
    return `${API_URL}${item.image}`
  }
  return '/placeholder-product.png'
}

const getStatusText = (status) => {
  const statusMap = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    shipping: 'Đang giao',
    delivered: 'Đã giao',
    cancelled: 'Đã hủy'
  }
  return statusMap[status] || status
}

const startEdit = () => {
  form.value = {
    name: authStore.user?.name || '',
    phone: authStore.user?.phone || '',
    address: {
      street: authStore.user?.address?.street || '',
      city: authStore.user?.address?.city || '',
      district: authStore.user?.address?.district || ''
    }
  }
  editing.value = true
}

const cancelEdit = () => {
  editing.value = false
}

const saveProfile = async () => {
  saving.value = true
  try {
    await authAPI.updateProfile(form.value)
    await authStore.fetchUser()
    toastStore.success('Cập nhật thông tin thành công')
    editing.value = false
  } catch (error) {
    // Error handled by API
  } finally {
    saving.value = false
  }
}

const changePassword = async () => {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    toastStore.error('Mật khẩu xác nhận không khớp')
    return
  }

  if (passwordForm.value.newPassword.length < 6) {
    toastStore.error('Mật khẩu mới phải có ít nhất 6 ký tự')
    return
  }

  changingPassword.value = true
  try {
    await authAPI.changePassword({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    })
    toastStore.success('Đổi mật khẩu thành công')
    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  } catch (error) {
    // Error handled by API
  } finally {
    changingPassword.value = false
  }
}

const fetchOrders = async () => {
  loadingOrders.value = true
  try {
    const response = await orderAPI.getMyOrders({ page: orderPage.value, limit: 5 })
    orders.value = response.data
    totalOrderPages.value = response.pagination?.totalPages || 1
  } catch (error) {
    console.error('Error fetching orders:', error)
  } finally {
    loadingOrders.value = false
  }
}

const changeOrderPage = (page) => {
  orderPage.value = page
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.profile-page {
  min-height: calc(100vh - 140px);
  background-color: var(--bg-secondary);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-6);
}

.profile-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: var(--space-6);
}

/* Sidebar */
.profile-sidebar {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  height: fit-content;
}

.user-info {
  text-align: center;
  padding-bottom: var(--space-4);
  margin-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.user-avatar {
  width: 80px;
  height: 80px;
  margin: 0 auto var(--space-3);
  background-color: var(--primary-600);
  color: white;
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-name {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.user-email {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.profile-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--text-sm);
  text-align: left;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.nav-item:hover {
  background-color: var(--gray-100);
  color: var(--text-primary);
}

.nav-item.active {
  background-color: var(--primary-50);
  color: var(--primary-600);
  font-weight: var(--font-medium);
}

/* Content */
.profile-content {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-6);
}

.content-title {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Profile Info */
.profile-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.info-row {
  display: flex;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.info-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.info-label {
  width: 150px;
  color: var(--text-tertiary);
  font-size: var(--text-sm);
}

.info-value {
  flex: 1;
  color: var(--text-primary);
}

/* Profile Form */
.profile-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-hint {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: var(--space-1);
}

.form-actions {
  display: flex;
  gap: var(--space-3);
  justify-content: flex-end;
}

/* Password Form */
.password-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-width: 400px;
}

/* Orders */
.empty-orders {
  text-align: center;
  padding: var(--space-8);
}

.empty-orders svg {
  color: var(--text-tertiary);
  margin-bottom: var(--space-4);
}

.empty-orders p {
  color: var(--text-secondary);
  margin-bottom: var(--space-4);
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.order-card {
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3) var(--space-4);
  background-color: var(--gray-50);
}

.order-id .label {
  color: var(--text-tertiary);
  font-size: var(--text-sm);
  margin-right: var(--space-1);
}

.order-id .value {
  font-family: var(--font-accent);
  font-weight: var(--font-semibold);
}

.order-status {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
}

.status-pending {
  background-color: var(--warning-bg);
  color: var(--warning);
}

.status-confirmed {
  background-color: var(--info-bg);
  color: var(--info);
}

.status-shipping {
  background-color: var(--primary-50);
  color: var(--primary-600);
}

.status-delivered {
  background-color: var(--success-bg);
  color: var(--success);
}

.status-cancelled {
  background-color: var(--error-bg);
  color: var(--error);
}

.order-items {
  padding: var(--space-4);
}

.order-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-2);
}

.order-item:last-child {
  margin-bottom: 0;
}

.order-item img {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: var(--radius-sm);
}

.order-item .item-info {
  flex: 1;
}

.order-item .item-name {
  display: block;
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.order-item .item-qty {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.order-item .item-price {
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.more-items {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  padding-top: var(--space-2);
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--border-light);
}

.order-total .label {
  color: var(--text-tertiary);
  font-size: var(--text-sm);
  margin-right: var(--space-2);
}

.order-total .value {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--primary-600);
}

/* Responsive */
@media (max-width: 768px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: 1;
  }

  .info-row {
    flex-direction: column;
    gap: var(--space-1);
  }

  .info-label {
    width: auto;
  }
}
</style>
