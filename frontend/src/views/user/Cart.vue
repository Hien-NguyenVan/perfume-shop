<!--
  Cart.vue - Trang giỏ hàng
  Hiển thị danh sách sản phẩm, cập nhật số lượng, xóa và tính tổng tiền
-->
<template>
  <div class="cart-page">
    <div class="container py-6">
      <h1 class="page-title">Giỏ hàng</h1>

      <!-- Empty Cart -->
      <div v-if="cartStore.items.length === 0" class="empty-cart">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="9" cy="21" r="1"/>
          <circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <h2>Giỏ hàng trống</h2>
        <p>Bạn chưa có sản phẩm nào trong giỏ hàng</p>
        <router-link to="/" class="btn btn-primary">Tiếp tục mua sắm</router-link>
      </div>

      <!-- Cart Content -->
      <div v-else class="cart-layout">
        <!-- Cart Items -->
        <div class="cart-items">
          <div class="cart-header">
            <div class="col-product">Sản phẩm</div>
            <div class="col-price">Đơn giá</div>
            <div class="col-quantity">Số lượng</div>
            <div class="col-total">Thành tiền</div>
            <div class="col-action"></div>
          </div>

          <div v-for="item in cartStore.items" :key="item._id" class="cart-item">
            <div class="col-product">
              <router-link :to="`/product/${item.product._id}`" class="product-image">
                <img :src="getProductImage(item.product)" :alt="item.product.name" />
              </router-link>
              <div class="product-info">
                <router-link :to="`/product/${item.product._id}`" class="product-name">
                  {{ item.product.name }}
                </router-link>
                <div class="product-brand" v-if="item.product.brand">{{ item.product.brand }}</div>
                <div class="product-volume" v-if="item.product.volume">{{ item.product.volume }}</div>
              </div>
            </div>

            <div class="col-price">
              <span v-if="item.product.salePrice && item.product.salePrice < item.product.price" class="price-sale">
                {{ formatPrice(item.product.salePrice) }}
              </span>
              <span v-else class="price">
                {{ formatPrice(item.product.price) }}
              </span>
            </div>

            <div class="col-quantity">
              <div class="quantity-input">
                <button @click="updateQuantity(item, item.quantity - 1)" :disabled="item.quantity <= 1">-</button>
                <input
                  type="number"
                  :value="item.quantity"
                  @change="onQuantityChange(item, $event)"
                  min="1"
                  :max="item.product.stock"
                />
                <button @click="updateQuantity(item, item.quantity + 1)" :disabled="item.quantity >= item.product.stock">+</button>
              </div>
            </div>

            <div class="col-total">
              <span class="total-price">{{ formatPrice(getItemTotal(item)) }}</span>
            </div>

            <div class="col-action">
              <button @click="removeItem(item)" class="remove-btn" title="Xóa">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
            </div>
          </div>

          <div class="cart-actions">
            <button @click="clearCart" class="btn btn-outline">
              Xóa tất cả
            </button>
            <router-link to="/" class="btn btn-outline">
              Tiếp tục mua sắm
            </router-link>
          </div>
        </div>

        <!-- Cart Summary -->
        <div class="cart-summary">
          <h3 class="summary-title">Tóm tắt đơn hàng</h3>

          <div class="summary-row">
            <span>Tạm tính ({{ cartStore.totalItems }} sản phẩm)</span>
            <span>{{ formatPrice(cartStore.subtotal) }}</span>
          </div>

          <div class="summary-row">
            <span>Phí vận chuyển</span>
            <span>{{ shippingFee > 0 ? formatPrice(shippingFee) : 'Miễn phí' }}</span>
          </div>

          <div v-if="cartStore.subtotal < freeShippingThreshold" class="shipping-note">
            Mua thêm {{ formatPrice(freeShippingThreshold - cartStore.subtotal) }} để được miễn phí vận chuyển
          </div>

          <div class="summary-divider"></div>

          <div class="summary-row total">
            <span>Tổng cộng</span>
            <span class="total-amount">{{ formatPrice(cartStore.subtotal + shippingFee) }}</span>
          </div>

          <router-link to="/checkout" class="btn btn-primary btn-lg btn-block">
            Tiến hành thanh toán
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang Cart
 * - Hiển thị sản phẩm trong giỏ
 * - Cập nhật số lượng, xóa sản phẩm
 * - Tính phí ship và tổng tiền
 */
import { computed } from 'vue'
import { useCartStore } from '@/stores/cart'
import { useToastStore } from '@/stores/toast'

const cartStore = useCartStore()
const toastStore = useToastStore()

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const freeShippingThreshold = 500000
const baseShippingFee = 30000

const getProductImage = (product) => {
  if (product?.images && product.images.length > 0) {
    const img = product.images[0]
    if (img.startsWith('http')) return img
    return `${API_URL}${img}`
  }
  return '/placeholder-product.png'
}

const shippingFee = computed(() => {
  return cartStore.subtotal >= freeShippingThreshold ? 0 : baseShippingFee
})

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const getItemTotal = (item) => {
  const price = item.product.salePrice && item.product.salePrice < item.product.price
    ? item.product.salePrice
    : item.product.price
  return price * item.quantity
}

const updateQuantity = async (item, newQuantity) => {
  if (newQuantity < 1 || newQuantity > item.product.stock) return
  try {
    await cartStore.updateQuantity(item._id, newQuantity)
  } catch (error) {
    // Error handled by store
  }
}

const onQuantityChange = (item, event) => {
  const newQuantity = parseInt(event.target.value) || 1
  updateQuantity(item, newQuantity)
}

const removeItem = async (item) => {
  try {
    await cartStore.removeItem(item._id)
    toastStore.success('Đã xóa sản phẩm khỏi giỏ hàng')
  } catch (error) {
    // Error handled by store
  }
}

const clearCart = async () => {
  if (confirm('Bạn có chắc muốn xóa tất cả sản phẩm trong giỏ hàng?')) {
    try {
      await cartStore.clearCart()
      toastStore.success('Đã xóa tất cả sản phẩm')
    } catch (error) {
      // Error handled by store
    }
  }
}
</script>

<style scoped>
.cart-page {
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

.empty-cart svg {
  color: var(--text-tertiary);
  margin-bottom: var(--space-4);
}

.empty-cart h2 {
  font-family: var(--font-heading);
  font-size: var(--text-xl);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.empty-cart p {
  color: var(--text-secondary);
  margin-bottom: var(--space-6);
}

/* Cart Layout */
.cart-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: var(--space-6);
  align-items: start;
}

/* Cart Items */
.cart-items {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.cart-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 50px;
  gap: var(--space-4);
  padding: var(--space-4);
  background-color: var(--gray-50);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-secondary);
}

.cart-item {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 50px;
  gap: var(--space-4);
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
  align-items: center;
}

.cart-item:last-child {
  border-bottom: none;
}

.col-product {
  display: flex;
  gap: var(--space-3);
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
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.product-name {
  font-weight: var(--font-medium);
  color: var(--text-primary);
  text-decoration: none;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-name:hover {
  color: var(--primary-600);
}

.product-brand,
.product-volume {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.col-price,
.col-total {
  text-align: center;
}

.price,
.price-sale {
  font-family: var(--font-accent);
  font-weight: var(--font-semibold);
}

.price-sale {
  color: var(--error);
}

.total-price {
  font-family: var(--font-accent);
  font-weight: var(--font-bold);
  color: var(--primary-600);
}

.col-quantity {
  display: flex;
  justify-content: center;
}

.quantity-input {
  display: flex;
  align-items: center;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
}

.quantity-input button {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.quantity-input button:hover:not(:disabled) {
  background-color: var(--gray-100);
}

.quantity-input button:disabled {
  color: var(--text-tertiary);
  cursor: not-allowed;
}

.quantity-input input {
  width: 50px;
  height: 32px;
  text-align: center;
  border: none;
  border-left: 1px solid var(--border-medium);
  border-right: 1px solid var(--border-medium);
  font-size: var(--text-sm);
}

.quantity-input input::-webkit-inner-spin-button,
.quantity-input input::-webkit-outer-spin-button {
  -webkit-appearance: none;
}

.col-action {
  display: flex;
  justify-content: center;
}

.remove-btn {
  padding: var(--space-2);
  color: var(--text-tertiary);
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.remove-btn:hover {
  color: var(--error);
  background-color: var(--error-bg);
}

.cart-actions {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid var(--border-light);
}

/* Cart Summary */
.cart-summary {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  position: sticky;
  top: var(--space-4);
}

.summary-title {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-secondary);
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

.shipping-note {
  font-size: var(--text-xs);
  color: var(--warning);
  padding: var(--space-2) var(--space-3);
  background-color: var(--warning-bg);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-3);
}

.summary-divider {
  height: 1px;
  background-color: var(--border-light);
  margin: var(--space-4) 0;
}

/* Responsive */
@media (max-width: 1024px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }

  .cart-summary {
    position: static;
  }
}

@media (max-width: 768px) {
  .cart-header {
    display: none;
  }

  .cart-item {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .col-product {
    grid-column: 1;
  }

  .col-price,
  .col-quantity,
  .col-total {
    display: flex;
    justify-content: space-between;
    text-align: left;
  }

  .col-price::before {
    content: 'Đơn giá:';
    color: var(--text-tertiary);
  }

  .col-quantity::before {
    content: 'Số lượng:';
    color: var(--text-tertiary);
  }

  .col-total::before {
    content: 'Thành tiền:';
    color: var(--text-tertiary);
  }

  .col-action {
    justify-content: flex-start;
  }

  .cart-actions {
    flex-direction: column;
  }
}
</style>
