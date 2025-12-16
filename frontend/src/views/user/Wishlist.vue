<!--
  Wishlist.vue - Trang danh sách yêu thích
  Hiển thị sản phẩm đã lưu vào wishlist với khả năng thêm vào giỏ hàng
-->
<template>
  <div class="wishlist-page">
    <div class="container py-6">
      <h1 class="page-title">Danh sách yêu thích</h1>

      <!-- Loading -->
      <Loading v-if="loading" />

      <!-- Empty Wishlist -->
      <div v-else-if="items.length === 0" class="empty-wishlist">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <h2>Chưa có sản phẩm yêu thích</h2>
        <p>Hãy thêm sản phẩm yêu thích để xem lại sau</p>
        <router-link to="/" class="btn btn-primary">Khám phá sản phẩm</router-link>
      </div>

      <!-- Wishlist Items -->
      <div v-else class="wishlist-content">
        <div class="wishlist-header">
          <p class="wishlist-count">{{ items.length }} sản phẩm</p>
          <button @click="clearWishlist" class="btn btn-outline btn-sm">
            Xóa tất cả
          </button>
        </div>

        <div class="wishlist-grid">
          <div v-for="product in items" :key="product._id" class="wishlist-item">
            <button @click="removeItem(product._id)" class="remove-btn" title="Xóa">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>

            <router-link :to="`/product/${product._id}`" class="item-image">
              <img :src="getProductImage(product)" :alt="product.name" />
              <span v-if="getDiscountPercent(product) > 0" class="discount-badge">
                -{{ getDiscountPercent(product) }}%
              </span>
            </router-link>

            <div class="item-info">
              <router-link :to="`/product/${product._id}`" class="item-name">
                {{ product.name }}
              </router-link>

              <div v-if="product.brand" class="item-brand">
                {{ product.brand }}
              </div>

              <div class="item-price">
                <span v-if="product.salePrice && product.salePrice < product.price" class="price-sale">
                  {{ formatPrice(product.salePrice) }}
                </span>
                <span :class="{ 'price-original': product.salePrice && product.salePrice < product.price }">
                  {{ formatPrice(product.price) }}
                </span>
              </div>

              <div class="item-stock" :class="product.stock > 0 ? 'in-stock' : 'out-of-stock'">
                {{ product.stock > 0 ? 'Còn hàng' : 'Hết hàng' }}
              </div>

              <button
                @click="addToCart(product)"
                class="btn btn-primary btn-sm btn-block"
                :disabled="product.stock === 0"
              >
                {{ product.stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang Wishlist
 * - Fetch danh sách sản phẩm yêu thích
 * - Xóa sản phẩm khỏi wishlist
 * - Thêm sản phẩm vào giỏ hàng
 */
import { ref, onMounted } from 'vue'
import { wishlistAPI } from '@/services/api'
import { useCartStore } from '@/stores/cart'
import { useToastStore } from '@/stores/toast'
import Loading from '@/components/common/Loading.vue'

const cartStore = useCartStore()
const toastStore = useToastStore()

const loading = ref(true)
const items = ref([])

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const fetchWishlist = async () => {
  loading.value = true
  try {
    const response = await wishlistAPI.get()
    items.value = response.data?.products || []
  } catch (error) {
    console.error('Error fetching wishlist:', error)
  } finally {
    loading.value = false
  }
}

const getProductImage = (product) => {
  const image = product.images?.[0]
  if (!image) return '/placeholder.jpg'
  if (image.startsWith('http')) return image
  return `${API_URL}${image}`
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const getDiscountPercent = (product) => {
  if (!product.salePrice || product.salePrice >= product.price) return 0
  return Math.round(((product.price - product.salePrice) / product.price) * 100)
}

const removeItem = async (productId) => {
  try {
    await wishlistAPI.remove(productId)
    items.value = items.value.filter(product => product._id !== productId)
    toastStore.success('Đã xóa khỏi danh sách yêu thích')
  } catch (error) {
    // Error handled by API
  }
}

const clearWishlist = async () => {
  if (!confirm('Bạn có chắc muốn xóa tất cả sản phẩm yêu thích?')) return

  try {
    for (const product of items.value) {
      await wishlistAPI.remove(product._id)
    }
    items.value = []
    toastStore.success('Đã xóa tất cả sản phẩm yêu thích')
  } catch (error) {
    // Error handled by API
  }
}

const addToCart = async (product) => {
  try {
    await cartStore.addItem(product, 1)
    toastStore.success('Đã thêm vào giỏ hàng')
  } catch (error) {
    // Error handled by store
  }
}

onMounted(() => {
  fetchWishlist()
})
</script>

<style scoped>
.wishlist-page {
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

/* Empty Wishlist */
.empty-wishlist {
  text-align: center;
  padding: var(--space-12);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
}

.empty-wishlist svg {
  color: var(--text-tertiary);
  margin-bottom: var(--space-4);
}

.empty-wishlist h2 {
  font-family: var(--font-heading);
  font-size: var(--text-xl);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.empty-wishlist p {
  color: var(--text-secondary);
  margin-bottom: var(--space-6);
}

/* Wishlist Content */
.wishlist-content {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

.wishlist-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-6);
}

.wishlist-count {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

/* Wishlist Grid */
.wishlist-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-6);
}

.wishlist-item {
  position: relative;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-fast);
}

.wishlist-item:hover {
  border-color: var(--primary-500);
  box-shadow: var(--shadow-md);
}

.remove-btn {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  z-index: 1;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: 50%;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.remove-btn:hover {
  background-color: var(--error-bg);
  border-color: var(--error);
  color: var(--error);
}

.item-image {
  display: block;
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  background-color: var(--gray-100);
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

.wishlist-item:hover .item-image img {
  transform: scale(1.05);
}

.discount-badge {
  position: absolute;
  top: var(--space-2);
  left: var(--space-2);
  background-color: var(--error);
  color: white;
  font-family: var(--font-accent);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
}

.item-info {
  padding: var(--space-4);
}

.item-name {
  display: block;
  font-family: var(--font-heading);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  text-decoration: none;
  margin-bottom: var(--space-1);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  min-height: 40px;
}

.item-name:hover {
  color: var(--primary-600);
}

.item-brand {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-bottom: var(--space-2);
}

.item-price {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

.price-sale {
  font-family: var(--font-accent);
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--error);
}

.price-original {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  text-decoration: line-through;
}

.item-price span:not(.price-original):not(.price-sale) {
  font-family: var(--font-accent);
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--primary-600);
}

.item-stock {
  font-size: var(--text-xs);
  margin-bottom: var(--space-3);
}

.item-stock.in-stock {
  color: var(--success);
}

.item-stock.out-of-stock {
  color: var(--error);
}

/* Responsive */
@media (max-width: 1024px) {
  .wishlist-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .wishlist-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .wishlist-grid {
    grid-template-columns: 1fr;
  }
}
</style>
