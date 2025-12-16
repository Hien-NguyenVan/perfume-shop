<!--
  OrderHistory.vue - Trang lịch sử đơn hàng
  Hiển thị danh sách đơn hàng với filter theo trạng thái
-->
<template>
  <div class="order-history-page">
    <div class="container py-6">
      <h1 class="page-title">Lịch sử đơn hàng</h1>

      <!-- Filters -->
      <div class="filters-bar">
        <div class="filter-tabs">
          <button
            v-for="status in statusFilters"
            :key="status.value"
            @click="filterStatus = status.value"
            :class="['filter-tab', { active: filterStatus === status.value }]"
          >
            {{ status.label }}
          </button>
        </div>
      </div>

      <!-- Loading -->
      <Loading v-if="loading" />

      <!-- Empty -->
      <div v-else-if="orders.length === 0" class="empty-orders">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <h2>Không có đơn hàng nào</h2>
        <p>{{ filterStatus === 'all' ? 'Bạn chưa có đơn hàng nào' : 'Không có đơn hàng nào ở trạng thái này' }}</p>
        <router-link to="/" class="btn btn-primary">Mua sắm ngay</router-link>
      </div>

      <!-- Orders List -->
      <div v-else class="orders-list">
        <div v-for="order in orders" :key="order._id" :class="['order-card', `order-${order.status}`]">
          <div class="order-header">
            <div class="order-info">
              <div class="order-id">
                <span class="label">Mã đơn hàng:</span>
                <span class="value">{{ order.orderCode }}</span>
              </div>
              <div class="order-date">
                {{ formatDate(order.createdAt) }}
              </div>
            </div>
            <span :class="['order-status', `status-${order.status}`]">
              {{ getStatusText(order.status) }}
            </span>
          </div>

          <div class="order-body">
            <div class="order-items">
              <div v-for="item in order.items" :key="item.product" class="order-item">
                <router-link :to="`/product/${item.product}`" class="item-image">
                  <img :src="getItemImage(item)" :alt="item.name" />
                </router-link>
                <div class="item-info">
                  <router-link :to="`/product/${item.product}`" class="item-name">
                    {{ item.name }}
                  </router-link>
                  <div class="item-meta">
                    <span class="item-qty">Số lượng: {{ item.quantity }}</span>
                    <span class="item-price">{{ formatPrice(item.price) }}</span>
                  </div>
                </div>
                <div class="item-total">
                  {{ formatPrice(item.price * item.quantity) }}
                </div>
              </div>
            </div>
          </div>

          <div class="order-footer">
            <div class="order-summary">
              <div class="summary-row">
                <span>Tổng tiền hàng:</span>
                <span>{{ formatPrice(order.subtotal) }}</span>
              </div>
              <div v-if="order.discount > 0" class="summary-row discount">
                <span>Giảm giá:</span>
                <span>-{{ formatPrice(order.discount) }}</span>
              </div>
              <div class="summary-row">
                <span>Phí vận chuyển:</span>
                <span>{{ formatPrice(order.shippingFee) }}</span>
              </div>
              <div class="summary-row total">
                <span>Tổng cộng:</span>
                <span>{{ formatPrice(order.total) }}</span>
              </div>
            </div>

            <div class="order-actions">
              <router-link :to="`/orders/${order._id}`" class="btn btn-outline">
                Xem chi tiết
              </router-link>
              <button
                v-if="order.status === 'shipping'"
                @click="confirmDelivery(order._id)"
                class="btn btn-success"
              >
                Đã nhận hàng
              </button>
              <button
                v-if="order.status === 'pending'"
                @click="cancelOrder(order._id)"
                class="btn btn-error"
              >
                Hủy đơn
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="totalPages > 1"
          :current-page="currentPage"
          :total-pages="totalPages"
          @update:currentPage="changePage"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang OrderHistory
 * - Fetch danh sách đơn hàng của user
 * - Filter theo trạng thái (pending, confirmed, shipping, delivered, cancelled)
 * - Hỗ trợ hủy đơn và xác nhận đã nhận hàng
 */
import { ref, watch, onMounted } from 'vue'
import { orderAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import Loading from '@/components/common/Loading.vue'
import Pagination from '@/components/common/Pagination.vue'

const toastStore = useToastStore()

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const loading = ref(true)
const orders = ref([])
const currentPage = ref(1)
const totalPages = ref(1)
const filterStatus = ref('all')

const statusFilters = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'shipping', label: 'Đang giao' },
  { value: 'delivered', label: 'Đã giao' },
  { value: 'cancelled', label: 'Đã hủy' }
]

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

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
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

const fetchOrders = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      limit: 10
    }
    if (filterStatus.value !== 'all') {
      params.status = filterStatus.value
    }

    const response = await orderAPI.getMyOrders(params)
    orders.value = response.data
    totalPages.value = response.pagination?.totalPages || 1
  } catch (error) {
    console.error('Error fetching orders:', error)
  } finally {
    loading.value = false
  }
}

const cancelOrder = async (orderId) => {
  if (!confirm('Bạn có chắc muốn hủy đơn hàng này?')) return

  try {
    await orderAPI.cancel(orderId, { reason: 'Khách hàng yêu cầu hủy' })
    toastStore.success('Đã hủy đơn hàng')
    fetchOrders()
  } catch (error) {
    // Error handled by API
  }
}

const confirmDelivery = async (orderId) => {
  if (!confirm('Bạn xác nhận đã nhận được hàng?')) return

  try {
    await orderAPI.confirmDelivery(orderId)
    toastStore.success('Xác nhận đã nhận hàng thành công')
    fetchOrders()
  } catch (error) {
    // Error handled by API
  }
}

const changePage = (page) => {
  currentPage.value = page
  fetchOrders()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(filterStatus, () => {
  currentPage.value = 1
  fetchOrders()
})

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.order-history-page {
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

/* Filters */
.filters-bar {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-6);
}

.filter-tabs {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
}

.filter-tab {
  padding: var(--space-2) var(--space-4);
  background: transparent;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  white-space: nowrap;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.filter-tab:hover {
  border-color: var(--primary-500);
  color: var(--primary-600);
}

.filter-tab.active {
  background-color: var(--primary-600);
  border-color: var(--primary-600);
  color: white;
}

/* Empty */
.empty-orders {
  text-align: center;
  padding: var(--space-12);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
}

.empty-orders svg {
  color: var(--text-tertiary);
  margin-bottom: var(--space-4);
}

.empty-orders h2 {
  font-family: var(--font-heading);
  font-size: var(--text-xl);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.empty-orders p {
  color: var(--text-secondary);
  margin-bottom: var(--space-6);
}

/* Orders List */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.order-card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: box-shadow var(--transition-fast), transform var(--transition-fast);
}

.order-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

/* Status accent border */
.order-card::before {
  content: '';
  display: block;
  height: 4px;
  background: var(--gray-300);
}

.order-card.order-pending::before {
  background: linear-gradient(90deg, var(--warning), var(--warning-light, #fbbf24));
}

.order-card.order-confirmed::before {
  background: linear-gradient(90deg, var(--info), var(--info-light, #38bdf8));
}

.order-card.order-shipping::before {
  background: linear-gradient(90deg, var(--primary-600), var(--primary-400));
}

.order-card.order-delivered::before {
  background: linear-gradient(90deg, var(--success), var(--success-light, #4ade80));
}

.order-card.order-cancelled::before {
  background: linear-gradient(90deg, var(--error), var(--error-light, #f87171));
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: var(--space-4);
  background-color: var(--gray-50);
  border-bottom: 1px solid var(--border-light);
}

.order-id {
  margin-bottom: var(--space-1);
}

.order-id .label {
  color: var(--text-tertiary);
  font-size: var(--text-sm);
}

.order-id .value {
  font-family: var(--font-accent);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.order-date {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.order-status {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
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

.order-body {
  padding: var(--space-4);
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.order-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--border-light);
}

.order-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.item-image {
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--gray-100);
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
}

.item-name {
  display: block;
  font-weight: var(--font-medium);
  color: var(--text-primary);
  text-decoration: none;
  margin-bottom: var(--space-1);
}

.item-name:hover {
  color: var(--primary-600);
}

.item-meta {
  display: flex;
  gap: var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.item-total {
  font-family: var(--font-accent);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding: var(--space-4);
  border-top: 1px solid var(--border-light);
  background-color: var(--gray-50);
}

.order-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.summary-row {
  display: flex;
  gap: var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.summary-row.discount {
  color: var(--success);
}

.summary-row.total {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-top: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px dashed var(--border-light);
}

.summary-row.total span:last-child {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  color: var(--primary-600);
}

.order-actions {
  display: flex;
  gap: var(--space-2);
}

.btn-error {
  background-color: var(--error);
  color: white;
}

.btn-error:hover {
  background-color: var(--error-dark, #b91c1c);
}

.btn-success {
  background-color: var(--success);
  color: white;
}

.btn-success:hover {
  background-color: var(--success-dark, #15803d);
}

/* Responsive */
@media (max-width: 768px) {
  .filter-tabs {
    padding-bottom: var(--space-2);
  }

  .order-header {
    flex-direction: column;
    gap: var(--space-2);
  }

  .order-footer {
    flex-direction: column;
    gap: var(--space-4);
    align-items: stretch;
  }

  .order-actions {
    justify-content: stretch;
  }

  .order-actions .btn {
    flex: 1;
  }

  .order-item {
    flex-wrap: wrap;
  }

  .item-total {
    width: 100%;
    text-align: right;
    margin-top: var(--space-2);
  }
}
</style>
