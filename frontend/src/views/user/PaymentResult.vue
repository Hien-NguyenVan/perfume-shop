<!--
  PaymentResult.vue - Trang kết quả thanh toán VNPay
  Hiển thị trạng thái thanh toán: thành công, thất bại, hoặc lỗi
-->
<template>
  <div class="payment-result-page">
    <div class="container py-8">
      <div class="result-card">
        <!-- Success -->
        <template v-if="status === 'success'">
          <div class="result-icon success">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
          <h1 class="result-title">Thanh toán thành công!</h1>
          <p class="result-message">Cảm ơn bạn đã thanh toán. Đơn hàng của bạn đang được xử lý.</p>

          <div class="result-details">
            <div class="detail-row">
              <span class="detail-label">Mã đơn hàng:</span>
              <span class="detail-value">{{ orderCode }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Số tiền:</span>
              <span class="detail-value highlight">{{ formatPrice(amount) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Mã giao dịch VNPay:</span>
              <span class="detail-value">{{ transactionNo }}</span>
            </div>
          </div>
        </template>

        <!-- Failed -->
        <template v-else-if="status === 'failed'">
          <div class="result-icon failed">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
          </div>
          <h1 class="result-title">Thanh toán thất bại</h1>
          <p class="result-message">{{ message || 'Có lỗi xảy ra trong quá trình thanh toán.' }}</p>

          <div class="result-details" v-if="orderCode">
            <div class="detail-row">
              <span class="detail-label">Mã đơn hàng:</span>
              <span class="detail-value">{{ orderCode }}</span>
            </div>
          </div>

          <p class="result-note">
            Đơn hàng của bạn đã được lưu. Bạn có thể thanh toán lại hoặc chọn phương thức thanh toán khác.
          </p>
        </template>

        <!-- Error -->
        <template v-else>
          <div class="result-icon error">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <h1 class="result-title">Có lỗi xảy ra</h1>
          <p class="result-message">{{ message || 'Không thể xác minh kết quả thanh toán. Vui lòng liên hệ hỗ trợ.' }}</p>
        </template>

        <!-- Actions -->
        <div class="result-actions">
          <router-link
            v-if="orderCode"
            :to="`/orders`"
            class="btn btn-primary"
          >
            Xem đơn hàng của tôi
          </router-link>
          <router-link to="/" class="btn btn-secondary">
            Tiếp tục mua sắm
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang PaymentResult
 * - Đọc query params từ VNPay callback
 * - Hiển thị kết quả thanh toán
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const status = computed(() => route.query.status || 'error')
const orderCode = computed(() => route.query.orderCode || '')
const amount = computed(() => parseInt(route.query.amount) || 0)
const transactionNo = computed(() => route.query.transactionNo || '')
const message = computed(() => route.query.message || '')

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}
</script>

<style scoped>
.payment-result-page {
  min-height: calc(100vh - 140px);
  background-color: var(--bg-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.result-card {
  max-width: 500px;
  width: 100%;
  margin: 0 auto;
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-8);
  text-align: center;
  box-shadow: var(--shadow-lg);
}

.result-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--space-6);
}

.result-icon.success {
  background-color: #dcfce7;
  color: var(--success);
}

.result-icon.failed {
  background-color: #fee2e2;
  color: var(--error);
}

.result-icon.error {
  background-color: #fef3c7;
  color: var(--warning);
}

.result-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.result-message {
  color: var(--text-secondary);
  margin-bottom: var(--space-6);
}

.result-details {
  background-color: var(--bg-secondary);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  margin-bottom: var(--space-6);
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: var(--space-2) 0;
  border-bottom: 1px dashed var(--border-light);
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.detail-value {
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.detail-value.highlight {
  color: var(--primary-600);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
}

.result-note {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  margin-bottom: var(--space-6);
}

.result-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.result-actions .btn {
  width: 100%;
}
</style>
