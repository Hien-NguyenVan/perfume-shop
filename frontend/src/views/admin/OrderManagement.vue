<!--
  OrderManagement.vue - Trang quản lý đơn hàng
  Xem, lọc, cập nhật trạng thái đơn hàng và hủy đơn
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Quản lý đơn hàng</h1>
    </div>

    <!-- Filters -->
    <div class="card filters-card">
      <div class="filters">
        <div class="filter-group">
          <input
            v-model="filters.search"
            type="text"
            class="form-input"
            placeholder="Tìm mã đơn, tên khách hàng, SĐT..."
            @input="debouncedFetch"
          />
        </div>

        <div class="filter-group">
          <select v-model="filters.status" class="form-select" @change="fetchOrders">
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="shipping">Đang giao</option>
            <option value="delivered">Đã giao</option>
            <option value="cancelled">Đã hủy</option>
          </select>
        </div>

        <div class="filter-group">
          <select v-model="filters.paymentStatus" class="form-select" @change="fetchOrders">
            <option value="">Tất cả thanh toán</option>
            <option value="pending">Chưa thanh toán</option>
            <option value="paid">Đã thanh toán</option>
            <option value="refunded">Đã hoàn tiền</option>
          </select>
        </div>

        <div class="filter-group">
          <input
            v-model="filters.fromDate"
            type="date"
            class="form-input"
            @change="fetchOrders"
          />
        </div>

        <div class="filter-group">
          <input
            v-model="filters.toDate"
            type="date"
            class="form-input"
            @change="fetchOrders"
          />
        </div>

        <button v-if="hasFilters" class="btn btn-secondary" @click="clearFilters">
          Xóa bộ lọc
        </button>
      </div>
    </div>

    <!-- Order List -->
    <div class="card">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Sản phẩm</th>
              <th>Tổng tiền</th>
              <th>Thanh toán</th>
              <th>Trạng thái</th>
              <th>Ngày đặt</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="text-center">
                <Loading />
              </td>
            </tr>
            <tr v-else-if="orders.length === 0">
              <td colspan="8" class="text-center text-muted">
                Không có đơn hàng nào
              </td>
            </tr>
            <tr v-for="order in orders" :key="order._id">
              <td>
                <span class="order-code">{{ order.orderCode }}</span>
              </td>
              <td>
                <div class="customer-info">
                  <span class="customer-name">{{ order.shippingAddress?.name }}</span>
                  <span class="customer-phone">{{ order.shippingAddress?.phone }}</span>
                </div>
              </td>
              <td>
                <div class="order-items">
                  <span class="item-count">{{ order.items?.length || 0 }} sản phẩm</span>
                  <span class="item-preview">
                    {{ order.items?.map(i => i.name).slice(0, 2).join(', ') }}
                    {{ order.items?.length > 2 ? '...' : '' }}
                  </span>
                </div>
              </td>
              <td>
                <span class="order-total">{{ formatPrice(order.total) }}</span>
              </td>
              <td>
                <div class="payment-info">
                  <span class="payment-method">{{ getPaymentMethodText(order.paymentMethod) }}</span>
                  <span class="payment-status" :class="`payment-${order.paymentStatus}`">
                    {{ getPaymentStatusText(order.paymentStatus) }}
                  </span>
                </div>
              </td>
              <td>
                <span class="status-badge" :class="`status-${order.status}`">
                  {{ getStatusText(order.status) }}
                </span>
              </td>
              <td>{{ formatDate(order.createdAt) }}</td>
              <td>
                <div class="action-btns">
                  <button class="btn-icon" @click="viewOrder(order)" title="Xem chi tiết">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  </button>
                  <button
                    v-if="canUpdateStatus(order)"
                    class="btn-icon"
                    @click="openStatusModal(order)"
                    title="Cập nhật trạng thái"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <p class="showing-text">
          Hiển thị {{ orders.length }} / {{ pagination.total }} đơn hàng
        </p>
        <Pagination
          v-if="pagination.totalPages > 1"
          :current-page="pagination.page"
          :total-pages="pagination.totalPages"
          @update:current-page="changePage"
        />
      </div>
    </div>

    <!-- Order Detail Modal -->
    <Modal v-model="showDetailModal" title="Chi tiết đơn hàng" size="lg">
      <div v-if="selectedOrder" class="order-detail">
        <div class="detail-header">
          <div class="detail-info">
            <h3>{{ selectedOrder.orderCode }}</h3>
            <span class="status-badge" :class="`status-${selectedOrder.status}`">
              {{ getStatusText(selectedOrder.status) }}
            </span>
          </div>
          <p class="detail-date">Đặt lúc: {{ formatDateTime(selectedOrder.createdAt) }}</p>
        </div>

        <div class="detail-grid">
          <div class="detail-section">
            <h4>Thông tin khách hàng</h4>
            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Tên:</span>
                <span class="info-value">{{ selectedOrder.shippingAddress?.name }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">SĐT:</span>
                <span class="info-value">{{ selectedOrder.shippingAddress?.phone }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Địa chỉ:</span>
                <span class="info-value">
                  {{ selectedOrder.shippingAddress?.address }},
                  {{ selectedOrder.shippingAddress?.ward }},
                  {{ selectedOrder.shippingAddress?.district }},
                  {{ selectedOrder.shippingAddress?.city }}
                </span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>Thông tin thanh toán</h4>
            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Phương thức:</span>
                <span class="info-value">{{ getPaymentMethodText(selectedOrder.paymentMethod) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Trạng thái:</span>
                <span class="payment-status" :class="`payment-${selectedOrder.paymentStatus}`">
                  {{ getPaymentStatusText(selectedOrder.paymentStatus) }}
                </span>
              </div>
              <div v-if="selectedOrder.voucherCode" class="info-item">
                <span class="info-label">Voucher:</span>
                <span class="info-value">{{ selectedOrder.voucherCode }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>Sản phẩm</h4>
          <div class="items-list">
            <div v-for="item in selectedOrder.items" :key="item.product" class="order-item">
              <div class="item-image">
                <img v-if="item.image" :src="item.image" :alt="item.name" />
                <div v-else class="item-placeholder"></div>
              </div>
              <div class="item-info">
                <span class="item-name">{{ item.name }}</span>
                <span class="item-price">{{ formatPrice(item.price) }} x {{ item.quantity }}</span>
              </div>
              <span class="item-total">{{ formatPrice(item.price * item.quantity) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>Tổng cộng</h4>
          <div class="order-summary">
            <div class="summary-row">
              <span>Tạm tính:</span>
              <span>{{ formatPrice(selectedOrder.subtotal) }}</span>
            </div>
            <div v-if="selectedOrder.discount > 0" class="summary-row discount">
              <span>Giảm giá:</span>
              <span>-{{ formatPrice(selectedOrder.discount) }}</span>
            </div>
            <div class="summary-row">
              <span>Phí vận chuyển:</span>
              <span>{{ selectedOrder.shippingFee > 0 ? formatPrice(selectedOrder.shippingFee) : 'Miễn phí' }}</span>
            </div>
            <div class="summary-row total">
              <span>Tổng tiền:</span>
              <span>{{ formatPrice(selectedOrder.total) }}</span>
            </div>
          </div>
        </div>

        <div v-if="selectedOrder.note" class="detail-section">
          <h4>Ghi chú</h4>
          <p class="order-note">{{ selectedOrder.note }}</p>
        </div>

        <div v-if="selectedOrder.cancelReason" class="detail-section">
          <h4>Lý do hủy</h4>
          <p class="cancel-reason">{{ selectedOrder.cancelReason }}</p>
        </div>

        <!-- Status Timeline -->
        <div class="detail-section">
          <h4>Lịch sử trạng thái</h4>
          <div class="status-timeline">
            <div class="timeline-item" :class="{ active: true }">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <span class="timeline-status">Đặt hàng</span>
                <span class="timeline-date">{{ formatDateTime(selectedOrder.createdAt) }}</span>
              </div>
            </div>
            <div v-if="selectedOrder.confirmedAt" class="timeline-item active">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <span class="timeline-status">Xác nhận</span>
                <span class="timeline-date">{{ formatDateTime(selectedOrder.confirmedAt) }}</span>
              </div>
            </div>
            <div v-if="selectedOrder.shippedAt" class="timeline-item active">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <span class="timeline-status">Đang giao</span>
                <span class="timeline-date">{{ formatDateTime(selectedOrder.shippedAt) }}</span>
              </div>
            </div>
            <div v-if="selectedOrder.deliveredAt" class="timeline-item active">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <span class="timeline-status">Đã giao</span>
                <span class="timeline-date">{{ formatDateTime(selectedOrder.deliveredAt) }}</span>
              </div>
            </div>
            <div v-if="selectedOrder.cancelledAt" class="timeline-item cancelled">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <span class="timeline-status">Đã hủy</span>
                <span class="timeline-date">{{ formatDateTime(selectedOrder.cancelledAt) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showDetailModal = false">Đóng</button>
        <button
          v-if="selectedOrder && canUpdateStatus(selectedOrder)"
          type="button"
          class="btn btn-primary"
          @click="openStatusModal(selectedOrder); showDetailModal = false"
        >
          Cập nhật trạng thái
        </button>
      </template>
    </Modal>

    <!-- Update Status Modal -->
    <Modal v-model="showStatusModal" title="Cập nhật trạng thái đơn hàng" size="sm">
      <div v-if="orderToUpdate" class="status-form">
        <p class="status-info">
          Đơn hàng: <strong>{{ orderToUpdate.orderCode }}</strong>
        </p>
        <p class="status-info">
          Trạng thái hiện tại:
          <span class="status-badge" :class="`status-${orderToUpdate.status}`">
            {{ getStatusText(orderToUpdate.status) }}
          </span>
        </p>

        <div class="form-group">
          <label class="form-label">Trạng thái mới</label>
          <select v-model="newStatus" class="form-select">
            <option value="" disabled>Chọn trạng thái</option>
            <option
              v-for="status in getAvailableStatuses(orderToUpdate.status)"
              :key="status.value"
              :value="status.value"
            >
              {{ status.label }}
            </option>
          </select>
        </div>

        <div v-if="newStatus === 'cancelled'" class="form-group">
          <label class="form-label">Lý do hủy</label>
          <textarea
            v-model="cancelReason"
            class="form-input"
            rows="3"
            placeholder="Nhập lý do hủy đơn hàng"
          ></textarea>
        </div>
      </div>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showStatusModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-primary"
          @click="updateOrderStatus"
          :disabled="!newStatus || updating"
        >
          {{ updating ? 'Đang cập nhật...' : 'Cập nhật' }}
        </button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang OrderManagement
 * - Fetch và filter đơn hàng
 * - Xem chi tiết và cập nhật trạng thái đơn hàng
 * - Hỗ trợ hủy đơn với lý do
 */
import { ref, computed, onMounted } from 'vue'
import { orderAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import Modal from '@/components/common/Modal.vue'
import Loading from '@/components/common/Loading.vue'
import Pagination from '@/components/common/Pagination.vue'

const toastStore = useToastStore()

const orders = ref([])
const loading = ref(true)
const showDetailModal = ref(false)
const showStatusModal = ref(false)
const selectedOrder = ref(null)
const orderToUpdate = ref(null)
const newStatus = ref('')
const cancelReason = ref('')
const updating = ref(false)

const filters = ref({
  search: '',
  status: '',
  paymentStatus: '',
  fromDate: '',
  toDate: ''
})

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

let debounceTimer = null

const hasFilters = computed(() => {
  return filters.value.search || filters.value.status || filters.value.paymentStatus ||
         filters.value.fromDate || filters.value.toDate
})

const fetchOrders = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      limit: pagination.value.limit,
      ...filters.value
    }

    // Remove empty values
    Object.keys(params).forEach(key => {
      if (!params[key]) delete params[key]
    })

    const response = await orderAPI.getAll(params)
    orders.value = response.data || response.orders || []
    if (response.pagination) {
      pagination.value = { ...pagination.value, ...response.pagination }
    }
  } catch (error) {
    console.error('Error fetching orders:', error)
  } finally {
    loading.value = false
  }
}

const debouncedFetch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    pagination.value.page = 1
    fetchOrders()
  }, 500)
}

const changePage = (page) => {
  pagination.value.page = page
  fetchOrders()
}

const clearFilters = () => {
  filters.value = {
    search: '',
    status: '',
    paymentStatus: '',
    fromDate: '',
    toDate: ''
  }
  pagination.value.page = 1
  fetchOrders()
}

const viewOrder = (order) => {
  selectedOrder.value = order
  showDetailModal.value = true
}

const openStatusModal = (order) => {
  orderToUpdate.value = order
  newStatus.value = ''
  cancelReason.value = ''
  showStatusModal.value = true
}

const canUpdateStatus = (order) => {
  return !['delivered', 'cancelled'].includes(order.status)
}

const getAvailableStatuses = (currentStatus) => {
  const statusFlow = {
    pending: [
      { value: 'confirmed', label: 'Xác nhận đơn hàng' },
      { value: 'cancelled', label: 'Hủy đơn hàng' }
    ],
    confirmed: [
      { value: 'shipping', label: 'Giao cho vận chuyển' },
      { value: 'cancelled', label: 'Hủy đơn hàng' }
    ],
    shipping: [
      { value: 'delivered', label: 'Đã giao thành công' }
    ]
  }
  return statusFlow[currentStatus] || []
}

const updateOrderStatus = async () => {
  if (!newStatus.value) {
    toastStore.error('Vui lòng chọn trạng thái mới')
    return
  }

  if (newStatus.value === 'cancelled' && !cancelReason.value.trim()) {
    toastStore.error('Vui lòng nhập lý do hủy')
    return
  }

  updating.value = true
  try {
    const data = {
      status: newStatus.value
    }
    if (newStatus.value === 'cancelled') {
      data.cancelReason = cancelReason.value.trim()
    }

    await orderAPI.updateStatus(orderToUpdate.value._id, data)
    toastStore.success('Cập nhật trạng thái thành công')
    showStatusModal.value = false
    fetchOrders()
  } catch (error) {
    console.error('Error updating order status:', error)
  } finally {
    updating.value = false
  }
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

const getPaymentMethodText = (method) => {
  const methodMap = {
    cod: 'COD',
    vnpay: 'VNPay'
  }
  return methodMap[method] || method
}

const getPaymentStatusText = (status) => {
  const statusMap = {
    pending: 'Chưa thanh toán',
    paid: 'Đã thanh toán',
    refunded: 'Đã hoàn tiền'
  }
  return statusMap[status] || status
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN')
}

const formatDateTime = (date) => {
  return new Date(date).toLocaleString('vi-VN')
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-6);
}

.page-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  margin: 0;
}

.card {
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.filters-card {
  padding: var(--space-4);
  margin-bottom: var(--space-4);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}

.filter-group {
  flex: 1;
  min-width: 150px;
  max-width: 200px;
}

.form-input,
.form-select {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: var(--primary-500);
}

.table-container {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: var(--space-4);
  text-align: left;
  border-bottom: 1px solid var(--border-light);
}

.table th {
  background-color: var(--bg-secondary);
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  white-space: nowrap;
}

.table td {
  vertical-align: middle;
}

.order-code {
  font-family: monospace;
  font-weight: var(--font-semibold);
  color: var(--primary-600);
}

.customer-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.customer-name {
  font-weight: var(--font-medium);
}

.customer-phone {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.item-count {
  font-weight: var(--font-medium);
}

.item-preview {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-total {
  font-weight: var(--font-semibold);
  color: var(--primary-600);
}

.payment-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.payment-method {
  font-size: var(--text-sm);
}

.payment-status {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.payment-pending {
  background-color: var(--warning-50);
  color: var(--warning-700);
}

.payment-paid {
  background-color: var(--success-50);
  color: var(--success-700);
}

.payment-refunded {
  background-color: var(--gray-100);
  color: var(--gray-600);
}

.status-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.status-pending {
  background-color: #fef3c7;
  color: #b45309;
  border: 1px solid #fcd34d;
}

.status-confirmed {
  background-color: #dbeafe;
  color: #1d4ed8;
  border: 1px solid #93c5fd;
}

.status-shipping {
  background-color: #e0f2fe;
  color: #0369a1;
  border: 1px solid #7dd3fc;
}

.status-delivered {
  background-color: #dcfce7;
  color: #15803d;
  border: 1px solid #86efac;
}

.status-cancelled {
  background-color: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fca5a5;
}

.action-btns {
  display: flex;
  gap: var(--space-2);
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background-color: var(--bg-secondary);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}

.btn-icon:hover {
  background-color: var(--primary-50);
  color: var(--primary-600);
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-top: 1px solid var(--border-light);
}

.showing-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0;
}

/* Order Detail Modal */
.order-detail {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.detail-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.detail-info h3 {
  margin: 0;
  font-family: monospace;
}

.detail-date {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-6);
}

.detail-section h4 {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  margin: 0 0 var(--space-3) 0;
  color: var(--text-primary);
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.info-item {
  display: flex;
  gap: var(--space-2);
  font-size: var(--text-sm);
}

.info-label {
  color: var(--text-secondary);
  min-width: 80px;
}

.info-value {
  color: var(--text-primary);
}

.items-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.order-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background-color: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.item-image {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  overflow: hidden;
  flex-shrink: 0;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-placeholder {
  width: 100%;
  height: 100%;
  background-color: var(--gray-200);
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.item-name {
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
}

.item-price {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.item-total {
  font-weight: var(--font-semibold);
  color: var(--primary-600);
}

.order-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  background-color: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-sm);
}

.summary-row.discount {
  color: var(--success-600);
}

.summary-row.total {
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-light);
  font-weight: var(--font-semibold);
  font-size: var(--text-base);
}

.summary-row.total span:last-child {
  color: var(--primary-600);
}

.order-note,
.cancel-reason {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding: var(--space-3);
  background-color: var(--bg-secondary);
  border-radius: var(--radius-md);
  margin: 0;
}

.cancel-reason {
  background-color: var(--error-50);
  color: var(--error-700);
}

/* Status Timeline */
.status-timeline {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-left: var(--space-4);
  border-left: 2px solid var(--border-light);
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  position: relative;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: var(--gray-300);
  position: absolute;
  left: calc(-1 * var(--space-4) - 7px);
}

.timeline-item.active .timeline-dot {
  background-color: var(--success-500);
}

.timeline-item.cancelled .timeline-dot {
  background-color: var(--error-500);
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.timeline-status {
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
}

.timeline-date {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Status Form */
.status-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.status-info {
  font-size: var(--text-sm);
  margin: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.form-label {
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
}

textarea.form-input {
  resize: vertical;
  min-height: 80px;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-weight: var(--font-medium);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.btn-primary {
  background-color: var(--primary-600);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-700);
}

.btn-secondary {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.btn-secondary:hover {
  background-color: var(--gray-200);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.text-center {
  text-align: center;
}

.text-muted {
  color: var(--text-tertiary);
}

@media (max-width: 768px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-group {
    max-width: none;
  }
}
</style>
