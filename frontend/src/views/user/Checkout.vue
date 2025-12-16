<!--
  Checkout.vue - Trang thanh toán đơn hàng
  Form nhập thông tin giao hàng, chọn phương thức thanh toán, áp dụng voucher
-->
<template>
  <div class="checkout-page">
    <div class="container py-6">
      <h1 class="page-title">Thanh toán</h1>

      <!-- Empty Cart Redirect -->
      <div v-if="cartStore.items.length === 0" class="empty-cart">
        <h2>Giỏ hàng trống</h2>
        <p>Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán</p>
        <router-link to="/" class="btn btn-primary">Tiếp tục mua sắm</router-link>
      </div>

      <form v-else @submit.prevent="submitOrder" class="checkout-layout">
        <!-- Shipping Info -->
        <div class="checkout-main">
          <div class="section">
            <h2 class="section-title">Thông tin giao hàng</h2>

            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Họ và tên *</label>
                <input
                  type="text"
                  v-model="form.name"
                  class="form-input"
                  :class="{ error: errors.name }"
                  placeholder="Nhập họ và tên"
                  required
                />
                <span v-if="errors.name" class="form-error">{{ errors.name }}</span>
              </div>

              <div class="form-group">
                <label class="form-label">Số điện thoại *</label>
                <input
                  type="tel"
                  v-model="form.phone"
                  class="form-input"
                  :class="{ error: errors.phone }"
                  placeholder="Nhập số điện thoại"
                  required
                />
                <span v-if="errors.phone" class="form-error">{{ errors.phone }}</span>
              </div>

              <div class="form-group full-width">
                <label class="form-label">Email</label>
                <input
                  type="email"
                  v-model="form.email"
                  class="form-input"
                  placeholder="Nhập email (không bắt buộc)"
                />
              </div>

              <div class="form-group full-width">
                <label class="form-label">Địa chỉ *</label>
                <input
                  type="text"
                  v-model="form.address"
                  class="form-input"
                  :class="{ error: errors.address }"
                  placeholder="Số nhà, tên đường"
                  required
                />
                <span v-if="errors.address" class="form-error">{{ errors.address }}</span>
              </div>

              <div class="form-group">
                <label class="form-label">Tỉnh/Thành phố *</label>
                <input
                  type="text"
                  v-model="form.city"
                  class="form-input"
                  :class="{ error: errors.city }"
                  placeholder="Nhập tỉnh/thành phố"
                  required
                />
                <span v-if="errors.city" class="form-error">{{ errors.city }}</span>
              </div>

              <div class="form-group">
                <label class="form-label">Quận/Huyện *</label>
                <input
                  type="text"
                  v-model="form.district"
                  class="form-input"
                  :class="{ error: errors.district }"
                  placeholder="Nhập quận/huyện"
                  required
                />
                <span v-if="errors.district" class="form-error">{{ errors.district }}</span>
              </div>

              <div class="form-group full-width">
                <label class="form-label">Ghi chú</label>
                <textarea
                  v-model="form.note"
                  class="form-textarea"
                  rows="3"
                  placeholder="Ghi chú thêm cho đơn hàng (không bắt buộc)"
                ></textarea>
              </div>
            </div>
          </div>

          <div class="section">
            <h2 class="section-title">Phương thức thanh toán</h2>

            <div class="payment-methods">
              <label class="payment-option">
                <input type="radio" v-model="form.paymentMethod" value="cod" />
                <div class="payment-info">
                  <span class="payment-name">Thanh toán khi nhận hàng (COD)</span>
                  <span class="payment-desc">Thanh toán bằng tiền mặt khi nhận được hàng</span>
                </div>
              </label>

              <label class="payment-option">
                <input type="radio" v-model="form.paymentMethod" value="vnpay" />
                <div class="payment-info">
                  <div class="payment-name-row">
                    <span class="payment-name">VNPay</span>
                    <span class="vnpay-badge">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                        <line x1="1" y1="10" x2="23" y2="10"/>
                      </svg>
                    </span>
                  </div>
                  <span class="payment-desc">Thanh toán qua VNPay (ATM/Visa/MasterCard/QR Code)</span>
                </div>
              </label>
            </div>
          </div>

          <!-- Order Items Preview -->
          <div class="section">
            <h2 class="section-title">Sản phẩm đặt mua ({{ cartStore.totalItems }})</h2>

            <div class="order-items">
              <div v-for="item in cartStore.items" :key="item.product._id" class="order-item">
                <div class="item-image">
                  <img :src="item.product.images?.[0] || '/placeholder.jpg'" :alt="item.product.name" />
                  <span class="item-quantity">{{ item.quantity }}</span>
                </div>
                <div class="item-info">
                  <span class="item-name">{{ item.product.name }}</span>
                  <span class="item-price">{{ formatPrice(getItemPrice(item)) }}</span>
                </div>
                <div class="item-total">
                  {{ formatPrice(getItemTotal(item)) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="checkout-sidebar">
          <div class="order-summary">
            <h3 class="summary-title">Tóm tắt đơn hàng</h3>

            <!-- Voucher -->
            <div class="voucher-section">
              <!-- Manual voucher input -->
              <div class="voucher-input">
                <input
                  type="text"
                  v-model="voucherCode"
                  class="form-input"
                  placeholder="Nhập mã giảm giá"
                  :disabled="appliedVoucher"
                />
                <button
                  type="button"
                  @click="applyVoucher"
                  class="btn btn-outline"
                  :disabled="!voucherCode || applyingVoucher || appliedVoucher"
                >
                  {{ applyingVoucher ? 'Đang kiểm tra...' : 'Áp dụng' }}
                </button>
              </div>

              <!-- Applied voucher -->
              <div v-if="appliedVoucher" class="voucher-applied">
                <span class="voucher-info">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  {{ appliedVoucher.code }} - Giảm {{ formatDiscount(appliedVoucher) }}
                </span>
                <button type="button" @click="removeVoucher" class="voucher-remove">Xóa</button>
              </div>

              <!-- Public vouchers list -->
              <div v-if="publicVouchers.length > 0" class="public-vouchers">
                <p class="public-vouchers-title">Hoặc chọn mã giảm giá</p>
                <div class="public-vouchers-list">
                  <VoucherCard
                    v-for="voucher in publicVouchers"
                    :key="voucher._id"
                    :voucher="voucher"
                    :order-total="cartStore.subtotal"
                    :selectable="true"
                    :is-selected="appliedVoucher?.code === voucher.code"
                    :show-usage="true"
                    @select="selectVoucher"
                  />
                </div>
              </div>
            </div>

            <div class="summary-divider"></div>

            <div class="summary-row">
              <span>Tạm tính</span>
              <span>{{ formatPrice(cartStore.subtotal) }}</span>
            </div>

            <div v-if="discount > 0" class="summary-row discount">
              <span>Giảm giá</span>
              <span>-{{ formatPrice(discount) }}</span>
            </div>

            <div class="summary-row">
              <span>Phí vận chuyển</span>
              <span>{{ shippingFee > 0 ? formatPrice(shippingFee) : 'Miễn phí' }}</span>
            </div>

            <div class="summary-divider"></div>

            <div class="summary-row total">
              <span>Tổng cộng</span>
              <span class="total-amount">{{ formatPrice(finalTotal) }}</span>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-lg btn-block"
              :disabled="submitting"
            >
              {{ submitting ? 'Đang xử lý...' : 'Đặt hàng' }}
            </button>

            <p class="checkout-note">
              Bằng việc đặt hàng, bạn đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của chúng tôi.
            </p>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang Checkout
 * - Validate form thông tin giao hàng
 * - Áp dụng voucher giảm giá
 * - Xử lý thanh toán COD và VNPay
 */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { orderAPI, voucherAPI, paymentAPI } from '@/services/api'
import VoucherCard from '@/components/voucher/VoucherCard.vue'

const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()
const toastStore = useToastStore()

const freeShippingThreshold = 500000
const baseShippingFee = 30000

const submitting = ref(false)
const applyingVoucher = ref(false)
const voucherCode = ref('')
const appliedVoucher = ref(null)
const publicVouchers = ref([])
const loadingVouchers = ref(false)
const errors = ref({})

const form = ref({
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  district: '',
  note: '',
  paymentMethod: 'cod'
})

const shippingFee = computed(() => {
  return cartStore.subtotal >= freeShippingThreshold ? 0 : baseShippingFee
})

const discount = computed(() => {
  if (!appliedVoucher.value) return 0

  const voucher = appliedVoucher.value
  let discountAmount = 0

  if (voucher.type === 'percent') {
    discountAmount = (cartStore.subtotal * voucher.value) / 100
    if (voucher.maxDiscount) {
      discountAmount = Math.min(discountAmount, voucher.maxDiscount)
    }
  } else {
    discountAmount = voucher.value
  }

  return Math.min(discountAmount, cartStore.subtotal)
})

const finalTotal = computed(() => {
  return cartStore.subtotal - discount.value + shippingFee.value
})

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const formatDiscount = (voucher) => {
  if (voucher.type === 'percent') {
    return `${voucher.value}%`
  }
  return formatPrice(voucher.value)
}

const getItemPrice = (item) => {
  return item.product.salePrice && item.product.salePrice < item.product.price
    ? item.product.salePrice
    : item.product.price
}

const getItemTotal = (item) => {
  return getItemPrice(item) * item.quantity
}

const validate = () => {
  errors.value = {}

  if (!form.value.name.trim()) {
    errors.value.name = 'Vui lòng nhập họ tên'
  }

  if (!form.value.phone.trim()) {
    errors.value.phone = 'Vui lòng nhập số điện thoại'
  } else if (!/^[0-9]{10,11}$/.test(form.value.phone.replace(/\s/g, ''))) {
    errors.value.phone = 'Số điện thoại không hợp lệ'
  }

  if (!form.value.address.trim()) {
    errors.value.address = 'Vui lòng nhập địa chỉ'
  }

  if (!form.value.city) {
    errors.value.city = 'Vui lòng chọn tỉnh/thành phố'
  }

  if (!form.value.district.trim()) {
    errors.value.district = 'Vui lòng nhập quận/huyện'
  }

  return Object.keys(errors.value).length === 0
}

const applyVoucher = async () => {
  if (!voucherCode.value.trim()) return

  applyingVoucher.value = true
  try {
    const response = await voucherAPI.check(voucherCode.value.trim(), cartStore.subtotal)
    appliedVoucher.value = response.data
    toastStore.success('Áp dụng mã giảm giá thành công')
  } catch (error) {
    appliedVoucher.value = null
  } finally {
    applyingVoucher.value = false
  }
}

const removeVoucher = () => {
  appliedVoucher.value = null
  voucherCode.value = ''
  toastStore.info('Đã xóa mã giảm giá')
}

const fetchPublicVouchers = async () => {
  loadingVouchers.value = true
  try {
    const response = await voucherAPI.getPublic()
    publicVouchers.value = response.data || []
  } catch (error) {
    console.error('Failed to fetch vouchers:', error)
  } finally {
    loadingVouchers.value = false
  }
}

const selectVoucher = async (voucher) => {
  // If clicking the same voucher, deselect it
  if (appliedVoucher.value?.code === voucher.code) {
    removeVoucher()
    return
  }

  // Apply the selected voucher
  voucherCode.value = voucher.code
  applyingVoucher.value = true
  try {
    const response = await voucherAPI.check(voucher.code, cartStore.subtotal)
    appliedVoucher.value = response.data
    toastStore.success('Áp dụng mã giảm giá thành công')
  } catch (error) {
    appliedVoucher.value = null
  } finally {
    applyingVoucher.value = false
  }
}

const submitOrder = async () => {
  if (!validate()) {
    toastStore.error('Vui lòng điền đầy đủ thông tin')
    return
  }

  submitting.value = true
  try {
    const orderData = {
      shippingAddress: {
        name: form.value.name,
        phone: form.value.phone,
        email: form.value.email,
        address: form.value.address,
        city: form.value.city,
        district: form.value.district
      },
      note: form.value.note,
      paymentMethod: form.value.paymentMethod,
      voucherCode: appliedVoucher.value?.code || null
    }

    const response = await orderAPI.create(orderData)
    const order = response.data

    // Clear cart after successful order
    await cartStore.clearCart()

    // If VNPay, redirect to payment gateway
    if (form.value.paymentMethod === 'vnpay') {
      toastStore.info('Đang chuyển đến trang thanh toán...')

      const paymentResponse = await paymentAPI.createVnpayUrl({ orderId: order._id })

      if (paymentResponse.paymentUrl) {
        // Redirect to VNPay
        window.location.href = paymentResponse.paymentUrl
      } else {
        toastStore.error('Không thể tạo liên kết thanh toán')
        router.push(`/orders/${order._id}`)
      }
    } else {
      // COD - go to order detail
      toastStore.success('Đặt hàng thành công!')
      router.push(`/orders/${order._id}`)
    }
  } catch (error) {
    // Error handled by API
  } finally {
    submitting.value = false
  }
}

// Pre-fill form with user data if logged in
onMounted(() => {
  if (authStore.isAuthenticated && authStore.user) {
    form.value.name = authStore.user.name || ''
    form.value.phone = authStore.user.phone || ''
    form.value.email = authStore.user.email || ''
    if (authStore.user.address) {
      form.value.address = authStore.user.address.street || ''
      form.value.city = authStore.user.address.city || ''
      form.value.district = authStore.user.address.district || ''
    }
  }
  // Fetch public vouchers
  fetchPublicVouchers()
})
</script>

<style scoped>
.checkout-page {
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

/* Empty Cart */
.empty-cart {
  text-align: center;
  padding: var(--space-12);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
}

.empty-cart h2 {
  font-family: var(--font-heading);
  margin-bottom: var(--space-2);
}

.empty-cart p {
  color: var(--text-secondary);
  margin-bottom: var(--space-6);
}

/* Checkout Layout */
.checkout-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: var(--space-6);
  align-items: start;
}

/* Main Content */
.checkout-main {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.section {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

.section-title {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

/* Form */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.form-group.full-width {
  grid-column: 1 / -1;
}

/* Payment Methods */
.payment-methods {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.payment-option {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.payment-option:hover:not(.disabled) {
  border-color: var(--primary-500);
}

.payment-option.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.payment-option input[type="radio"] {
  margin-top: 2px;
  accent-color: var(--primary-600);
}

.payment-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.payment-name {
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.payment-name-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.vnpay-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1) var(--space-2);
  background-color: #0066b3;
  color: white;
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
}

.payment-desc {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

/* Order Items */
.order-items {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.order-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background-color: var(--gray-50);
  border-radius: var(--radius-md);
}

.item-image {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--gray-100);
  flex-shrink: 0;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-quantity {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--primary-600);
  color: white;
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  border-radius: 50%;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.item-name {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.item-price {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.item-total {
  font-family: var(--font-accent);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Sidebar */
.checkout-sidebar {
  position: sticky;
  top: var(--space-4);
}

.order-summary {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

.summary-title {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

/* Voucher */
.voucher-section {
  margin-bottom: var(--space-4);
}

.voucher-input {
  display: flex;
  gap: var(--space-2);
}

.voucher-input .form-input {
  flex: 1;
}

.voucher-applied {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background-color: var(--success-bg);
  border-radius: var(--radius-md);
}

.voucher-info {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--success);
}

.voucher-remove {
  font-size: var(--text-sm);
  color: var(--error);
  background: transparent;
  border: none;
  cursor: pointer;
}

/* Public vouchers */
.public-vouchers {
  margin-top: var(--space-4);
}

.public-vouchers-title {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-3);
}

.public-vouchers-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-height: 320px;
  overflow-y: auto;
  padding-right: var(--space-2);
}

/* Prevent voucher cards from shrinking */
.public-vouchers-list :deep(.voucher-card) {
  flex-shrink: 0;
}

/* Custom scrollbar */
.public-vouchers-list::-webkit-scrollbar {
  width: 6px;
}

.public-vouchers-list::-webkit-scrollbar-track {
  background: var(--gray-100);
  border-radius: 3px;
}

.public-vouchers-list::-webkit-scrollbar-thumb {
  background: var(--gray-300);
  border-radius: 3px;
}

.public-vouchers-list::-webkit-scrollbar-thumb:hover {
  background: var(--gray-400);
}

/* Summary */
.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-3);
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

.total-amount {
  font-family: var(--font-accent);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--primary-600);
}

.summary-divider {
  height: 1px;
  background-color: var(--border-light);
  margin: var(--space-4) 0;
}

.checkout-note {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  text-align: center;
  margin-top: var(--space-4);
}

/* Responsive */
@media (max-width: 1024px) {
  .checkout-layout {
    grid-template-columns: 1fr;
  }

  .checkout-sidebar {
    position: static;
  }
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: 1;
  }
}
</style>
