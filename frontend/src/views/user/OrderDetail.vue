<!--
  OrderDetail.vue - Trang chi tiết đơn hàng
  Hiển thị thông tin đơn hàng, timeline trạng thái, hỗ trợ đánh giá sản phẩm
-->
<template>
  <div class="order-detail-page">
    <div class="container py-6">
      <!-- Loading -->
      <Loading v-if="loading" />

      <!-- Not Found -->
      <div v-else-if="!order" class="not-found">
        <h2>Không tìm thấy đơn hàng</h2>
        <router-link to="/orders" class="btn btn-primary">Xem đơn hàng của tôi</router-link>
      </div>

      <template v-else>
        <!-- Header -->
        <div class="page-header">
          <router-link to="/orders" class="back-link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
            Quay lại
          </router-link>
          <h1 class="page-title">Chi tiết đơn hàng {{ order.orderCode }}</h1>
        </div>

        <div class="order-layout">
          <!-- Main Content -->
          <div class="order-main">
            <!-- Status -->
            <div class="status-card">
              <div class="status-header">
                <span :class="['status-badge', `status-${order.status}`]">
                  {{ getStatusText(order.status) }}
                </span>
                <span class="order-date">{{ formatDate(order.createdAt) }}</span>
              </div>

              <!-- Status Timeline -->
              <div class="status-timeline">
                <div
                  v-for="(step, index) in statusSteps"
                  :key="step.status"
                  :class="['timeline-step', { active: isStatusActive(step.status), current: order.status === step.status }]"
                >
                  <div class="step-icon">
                    <svg v-if="isStatusActive(step.status)" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <polyline points="20 6 9 17 4 12" stroke="currentColor" stroke-width="3" fill="none"/>
                    </svg>
                    <span v-else>{{ index + 1 }}</span>
                  </div>
                  <div class="step-info">
                    <span class="step-label">{{ step.label }}</span>
                    <span v-if="getStatusTime(step.status)" class="step-time">
                      {{ getStatusTime(step.status) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Products -->
            <div class="section">
              <h2 class="section-title">Sản phẩm đã đặt</h2>
              <div class="products-list">
                <div v-for="item in order.items" :key="item.product" class="product-item">
                  <router-link :to="`/product/${item.product}`" class="product-image">
                    <img :src="getItemImage(item)" :alt="item.name" />
                  </router-link>
                  <div class="product-info">
                    <router-link :to="`/product/${item.product}`" class="product-name">
                      {{ item.name }}
                    </router-link>
                    <div class="product-price">
                      {{ formatPrice(item.price) }} x {{ item.quantity }}
                    </div>
                    <!-- Review button for delivered orders -->
                    <div v-if="order.status === 'delivered'" class="product-review-action">
                      <span v-if="getReviewStatus(item.product) === 'reviewed'" class="reviewed-badge">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                        </svg>
                        Đã đánh giá
                      </span>
                      <button
                        v-else
                        @click="openReviewModal(item)"
                        class="btn btn-sm btn-outline-primary"
                      >
                        Đánh giá
                      </button>
                    </div>
                  </div>
                  <div class="product-total">
                    {{ formatPrice(item.price * item.quantity) }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Review Modal -->
            <div v-if="showReviewModal" class="modal-overlay" @click.self="closeReviewModal">
              <div class="modal-content">
                <div class="modal-header">
                  <h3>Đánh giá sản phẩm</h3>
                  <button @click="closeReviewModal" class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                  <div class="review-product-info">
                    <img :src="getItemImage(reviewingItem)" :alt="reviewingItem?.name" />
                    <span>{{ reviewingItem?.name }}</span>
                  </div>
                  <div class="rating-select">
                    <span class="rating-label">Đánh giá của bạn:</span>
                    <div class="stars-select">
                      <button
                        v-for="i in 5"
                        :key="i"
                        type="button"
                        @click="reviewForm.rating = i"
                        @mouseenter="hoverRating = i"
                        @mouseleave="hoverRating = 0"
                        :class="['star-btn', { filled: i <= (hoverRating || reviewForm.rating) }]"
                      >
                        ★
                      </button>
                    </div>
                    <span class="rating-text">{{ getRatingText(reviewForm.rating) }}</span>
                  </div>
                  <textarea
                    v-model="reviewForm.comment"
                    placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                    class="form-textarea"
                    rows="4"
                  ></textarea>
                </div>
                <div class="modal-footer">
                  <button @click="closeReviewModal" class="btn btn-outline">Hủy</button>
                  <button
                    @click="submitReview"
                    class="btn btn-primary"
                    :disabled="reviewSubmitting || !reviewForm.comment.trim()"
                  >
                    {{ reviewSubmitting ? 'Đang gửi...' : 'Gửi đánh giá' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="order-sidebar">
            <!-- Shipping Info -->
            <div class="section">
              <h2 class="section-title">Thông tin giao hàng</h2>
              <div class="info-content">
                <div class="info-row">
                  <span class="info-label">Người nhận:</span>
                  <span class="info-value">{{ order.shippingAddress?.name }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Điện thoại:</span>
                  <span class="info-value">{{ order.shippingAddress?.phone }}</span>
                </div>
                <div v-if="order.shippingAddress?.email" class="info-row">
                  <span class="info-label">Email:</span>
                  <span class="info-value">{{ order.shippingAddress.email }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Địa chỉ:</span>
                  <span class="info-value">
                    {{ order.shippingAddress?.address }},
                    {{ order.shippingAddress?.district }},
                    {{ order.shippingAddress?.city }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Payment Info -->
            <div class="section">
              <h2 class="section-title">Thanh toán</h2>
              <div class="info-content">
                <div class="info-row">
                  <span class="info-label">Phương thức:</span>
                  <span class="info-value">
                    {{ order.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng' : 'VNPay' }}
                  </span>
                </div>
                <div class="info-row">
                  <span class="info-label">Trạng thái:</span>
                  <span :class="['info-value', order.paymentStatus === 'paid' ? 'text-success' : 'text-warning']">
                    {{ order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Order Summary -->
            <div class="section">
              <h2 class="section-title">Tổng đơn hàng</h2>
              <div class="summary-content">
                <div class="summary-row">
                  <span>Tạm tính</span>
                  <span>{{ formatPrice(order.subtotal) }}</span>
                </div>
                <div v-if="order.discount > 0" class="summary-row discount">
                  <span>Giảm giá</span>
                  <span>-{{ formatPrice(order.discount) }}</span>
                </div>
                <div class="summary-row">
                  <span>Phí vận chuyển</span>
                  <span>{{ formatPrice(order.shippingFee) }}</span>
                </div>
                <div class="summary-divider"></div>
                <div class="summary-row total">
                  <span>Tổng cộng</span>
                  <span>{{ formatPrice(order.total) }}</span>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div v-if="order.status === 'pending' || order.status === 'shipping'" class="section actions-section">
              <button
                v-if="order.status === 'shipping'"
                @click="confirmDelivery"
                class="btn btn-success btn-block"
                :disabled="confirming"
              >
                {{ confirming ? 'Đang xử lý...' : 'Đã nhận được hàng' }}
              </button>
              <button
                v-if="order.status === 'pending'"
                @click="cancelOrder"
                class="btn btn-error btn-block"
                :disabled="cancelling"
              >
                {{ cancelling ? 'Đang xử lý...' : 'Hủy đơn hàng' }}
              </button>
            </div>

            <!-- Note -->
            <div v-if="order.note" class="section">
              <h2 class="section-title">Ghi chú</h2>
              <p class="order-note">{{ order.note }}</p>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang OrderDetail
 * - Fetch chi tiết đơn hàng và hiển thị timeline trạng thái
 * - Hỗ trợ hủy đơn và xác nhận nhận hàng
 * - Modal đánh giá sản phẩm sau khi đã giao
 */
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { orderAPI, reviewAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import Loading from '@/components/common/Loading.vue'

const route = useRoute()
const router = useRouter()
const toastStore = useToastStore()

const loading = ref(true)
const order = ref(null)
const cancelling = ref(false)
const confirming = ref(false)

// Review state
const reviewableProducts = ref([])
const showReviewModal = ref(false)
const reviewingItem = ref(null)
const reviewSubmitting = ref(false)
const hoverRating = ref(0)
const reviewForm = ref({
  rating: 5,
  comment: ''
})

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const getItemImage = (item) => {
  if (item.image) {
    if (item.image.startsWith('http')) return item.image
    return `${API_URL}${item.image}`
  }
  return '/placeholder-product.png'
}

const statusSteps = [
  { status: 'pending', label: 'Chờ xác nhận' },
  { status: 'confirmed', label: 'Đã xác nhận' },
  { status: 'shipping', label: 'Đang giao hàng' },
  { status: 'delivered', label: 'Đã giao hàng' }
]

const statusOrder = ['pending', 'confirmed', 'shipping', 'delivered']

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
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

const isStatusActive = (status) => {
  if (order.value.status === 'cancelled') return false
  const currentIndex = statusOrder.indexOf(order.value.status)
  const stepIndex = statusOrder.indexOf(status)
  return stepIndex <= currentIndex
}

const getStatusTime = (status) => {
  if (!order.value.statusHistory) return null
  const history = order.value.statusHistory.find(h => h.status === status)
  if (history) {
    return new Date(history.timestamp).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  return null
}

const fetchOrder = async () => {
  loading.value = true
  try {
    const response = await orderAPI.getById(route.params.id)
    order.value = response.data
    // Fetch reviewable products if order is delivered
    if (order.value?.status === 'delivered') {
      fetchReviewableProducts()
    }
  } catch (error) {
    console.error('Error fetching order:', error)
    order.value = null
  } finally {
    loading.value = false
  }
}

const cancelOrder = async () => {
  if (!confirm('Bạn có chắc muốn hủy đơn hàng này?')) return

  cancelling.value = true
  try {
    await orderAPI.cancel(order.value._id, { reason: 'Khách hàng yêu cầu hủy' })
    toastStore.success('Đã hủy đơn hàng')
    fetchOrder()
  } catch (error) {
    // Error handled by API
  } finally {
    cancelling.value = false
  }
}

const confirmDelivery = async () => {
  if (!confirm('Bạn xác nhận đã nhận được hàng?')) return

  confirming.value = true
  try {
    await orderAPI.confirmDelivery(order.value._id)
    toastStore.success('Xác nhận đã nhận hàng thành công')
    fetchOrder()
  } catch (error) {
    // Error handled by API
  } finally {
    confirming.value = false
  }
}

// Review functions
const fetchReviewableProducts = async () => {
  if (order.value?.status !== 'delivered') return

  try {
    const response = await reviewAPI.getReviewableProducts(order.value._id)
    reviewableProducts.value = response.data
  } catch (error) {
    console.error('Error fetching reviewable products:', error)
  }
}

const getReviewStatus = (productId) => {
  const product = reviewableProducts.value.find(p => p.product === productId)
  if (product?.hasReviewed) return 'reviewed'
  return 'pending'
}

const getRatingText = (rating) => {
  const texts = {
    1: 'Rất tệ',
    2: 'Tệ',
    3: 'Bình thường',
    4: 'Tốt',
    5: 'Tuyệt vời'
  }
  return texts[rating] || ''
}

const openReviewModal = (item) => {
  reviewingItem.value = item
  reviewForm.value = { rating: 5, comment: '' }
  hoverRating.value = 0
  showReviewModal.value = true
}

const closeReviewModal = () => {
  showReviewModal.value = false
  reviewingItem.value = null
}

const submitReview = async () => {
  if (!reviewForm.value.comment.trim()) {
    toastStore.warning('Vui lòng nhập nội dung đánh giá')
    return
  }

  reviewSubmitting.value = true
  try {
    const formData = new FormData()
    formData.append('rating', reviewForm.value.rating)
    formData.append('comment', reviewForm.value.comment)
    formData.append('orderId', order.value._id)

    await reviewAPI.create(reviewingItem.value.product, formData)
    toastStore.success('Đánh giá của bạn đã được gửi')
    closeReviewModal()
    fetchReviewableProducts()
  } catch (error) {
    // Error handled by API
  } finally {
    reviewSubmitting.value = false
  }
}

onMounted(() => {
  fetchOrder()
})
</script>

<style scoped>
.order-detail-page {
  min-height: calc(100vh - 140px);
  background-color: var(--bg-secondary);
}

.page-header {
  margin-bottom: var(--space-6);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-secondary);
  text-decoration: none;
  font-size: var(--text-sm);
  margin-bottom: var(--space-2);
}

.back-link:hover {
  color: var(--primary-600);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

/* Not Found */
.not-found {
  text-align: center;
  padding: var(--space-12);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
}

.not-found h2 {
  font-family: var(--font-heading);
  margin-bottom: var(--space-4);
}

/* Layout */
.order-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: var(--space-6);
}

.order-main {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.order-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* Status Card */
.status-card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-6);
}

.status-badge {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  padding: var(--space-2) var(--space-4);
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

.order-date {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

/* Timeline */
.status-timeline {
  display: flex;
  justify-content: space-between;
  position: relative;
}

.status-timeline::before {
  content: '';
  position: absolute;
  top: 16px;
  left: 32px;
  right: 32px;
  height: 2px;
  background-color: var(--border-light);
}

.timeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
}

.step-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--gray-100);
  color: var(--text-tertiary);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  margin-bottom: var(--space-2);
}

.timeline-step.active .step-icon {
  background-color: var(--success);
  color: white;
}

.timeline-step.current .step-icon {
  background-color: var(--primary-600);
  color: white;
  box-shadow: 0 0 0 4px var(--primary-100);
}

.step-info {
  text-align: center;
}

.step-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  display: block;
}

.timeline-step.active .step-label,
.timeline-step.current .step-label {
  color: var(--text-primary);
  font-weight: var(--font-medium);
}

.step-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Section */
.section {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.section-title {
  font-family: var(--font-heading);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

/* Products List */
.products-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.product-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--border-light);
}

.product-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.product-image {
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--gray-100);
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  display: block;
  font-weight: var(--font-medium);
  color: var(--text-primary);
  text-decoration: none;
  margin-bottom: var(--space-1);
}

.product-name:hover {
  color: var(--primary-600);
}

.product-meta {
  display: flex;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  margin-bottom: var(--space-1);
}

.product-price {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.product-total {
  font-family: var(--font-accent);
  font-weight: var(--font-semibold);
  color: var(--primary-600);
}

/* Info Content */
.info-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-sm);
}

.info-label {
  color: var(--text-tertiary);
}

.info-value {
  color: var(--text-primary);
  text-align: right;
  flex: 1;
  margin-left: var(--space-2);
}

.text-success {
  color: var(--success);
}

.text-warning {
  color: var(--warning);
}

/* Summary */
.summary-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.summary-row {
  display: flex;
  justify-content: space-between;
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
}

.summary-row.total span:last-child {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  color: var(--primary-600);
}

.summary-divider {
  height: 1px;
  background-color: var(--border-light);
  margin: var(--space-2) 0;
}

/* Actions */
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

.actions-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* Note */
.order-note {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  font-style: italic;
}

/* Review Button */
.product-review-action {
  margin-top: var(--space-2);
}

.btn-sm {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-xs);
}

.btn-outline-primary {
  background: transparent;
  border: 1px solid var(--primary-500);
  color: var(--primary-600);
}

.btn-outline-primary:hover {
  background-color: var(--primary-50);
}

.reviewed-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--success);
  background-color: var(--success-bg);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-md);
}

/* Review Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: var(--space-4);
}

.modal-content {
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.modal-header h3 {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  font-size: var(--text-2xl);
  color: var(--text-tertiary);
  cursor: pointer;
  line-height: 1;
}

.modal-close:hover {
  color: var(--text-primary);
}

.modal-body {
  padding: var(--space-4);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid var(--border-light);
}

.review-product-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background-color: var(--gray-50);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-4);
}

.review-product-info img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: var(--radius-md);
}

.review-product-info span {
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.rating-select {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
}

.rating-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.stars-select {
  display: flex;
}

.star-btn {
  background: transparent;
  border: none;
  font-size: var(--text-2xl);
  color: var(--gray-300);
  cursor: pointer;
  transition: color var(--transition-fast), transform var(--transition-fast);
  padding: 0 2px;
}

.star-btn:hover {
  transform: scale(1.2);
}

.star-btn.filled {
  color: var(--warning);
}

.rating-text {
  font-size: var(--text-sm);
  color: var(--primary-600);
  font-weight: var(--font-medium);
}

.form-textarea {
  width: 100%;
  padding: var(--space-3);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  resize: vertical;
  font-family: inherit;
}

.form-textarea:focus {
  outline: none;
  border-color: var(--primary-500);
  box-shadow: 0 0 0 3px var(--primary-100);
}

/* Responsive */
@media (max-width: 1024px) {
  .order-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .status-timeline {
    flex-direction: column;
    gap: var(--space-3);
  }

  .status-timeline::before {
    top: 0;
    bottom: 0;
    left: 16px;
    right: auto;
    width: 2px;
    height: auto;
  }

  .timeline-step {
    flex-direction: row;
    gap: var(--space-3);
  }

  .step-icon {
    margin-bottom: 0;
  }

  .step-info {
    text-align: left;
  }
}
</style>
