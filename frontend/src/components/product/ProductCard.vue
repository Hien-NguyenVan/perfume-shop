<!--
  ProductCard.vue - Component hiển thị thẻ sản phẩm
  Hỗ trợ 2 chế độ hiển thị: grid và list
  Hiển thị hình ảnh, tên, giá, rating và nút thêm vào giỏ
-->
<template>
  <div :class="['product-card', { 'list-mode': viewMode === 'list' }]">
    <!-- Hình ảnh sản phẩm -->
    <router-link :to="`/product/${product._id}`" class="product-image">
      <img :src="productImage" :alt="product.name" />
      <!-- Badge giảm giá -->
      <span v-if="discountPercent > 0" class="discount-badge">
        -{{ discountPercent }}%
      </span>
    </router-link>

    <!-- Thông tin sản phẩm -->
    <div class="product-info">
      <!-- Tên sản phẩm -->
      <router-link :to="`/product/${product._id}`" class="product-name">
        {{ product.name }}
      </router-link>

      <!-- Thương hiệu -->
      <div v-if="product.brand" class="product-brand">
        {{ product.brand }}
      </div>

      <!-- Rating và số lượng đánh giá -->
      <div class="product-rating">
        <template v-if="product.rating > 0">
          <div class="stars">
            <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= product.rating }">
              ★
            </span>
          </div>
          <span class="rating-count">({{ product.reviewCount }})</span>
        </template>
        <span v-else class="no-rating">Chưa có đánh giá</span>
      </div>

      <!-- Giá sản phẩm -->
      <div class="product-price">
        <!-- Giá sale (nếu có) -->
        <span v-if="product.salePrice && product.salePrice < product.price" class="price-sale">
          {{ formatPrice(product.salePrice) }}
        </span>
        <!-- Giá gốc (gạch ngang nếu có giá sale) -->
        <span :class="{ 'price-original': product.salePrice && product.salePrice < product.price }">
          {{ formatPrice(product.price) }}
        </span>
      </div>

      <!-- Nút thêm vào giỏ hàng -->
      <div class="product-actions">
        <button @click="addToCart" class="btn btn-primary btn-sm btn-block" :disabled="!product.inStock">
          {{ product.inStock !== false ? 'Thêm vào giỏ' : 'Hết hàng' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho ProductCard component
 * Xử lý hiển thị thông tin sản phẩm và thêm vào giỏ hàng
 */
import { computed } from 'vue'
import { useCartStore } from '@/stores/cart'
import { useToastStore } from '@/stores/toast'

const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  viewMode: {
    type: String,
    default: 'grid'  // 'grid' hoặc 'list'
  }
})

const cartStore = useCartStore()
const toastStore = useToastStore()

/**
 * URL hình ảnh đầu tiên của sản phẩm
 */
const productImage = computed(() => {
  return props.product.images?.[0] || '/placeholder.jpg'
})

/**
 * Tính phần trăm giảm giá
 */
const discountPercent = computed(() => {
  if (!props.product.salePrice || props.product.salePrice >= props.product.price) return 0
  return Math.round(((props.product.price - props.product.salePrice) / props.product.price) * 100)
})

/**
 * Format giá tiền VND
 */
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

/**
 * Thêm sản phẩm vào giỏ hàng
 */
const addToCart = async () => {
  try {
    await cartStore.addItem(props.product, 1)
    toastStore.success('Đã thêm vào giỏ hàng')
  } catch (error) {
    // Error được xử lý bởi store
  }
}
</script>

<style scoped>
/* Card container */
.product-card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all var(--transition-fast);
}

/* Hover effect */
.product-card:hover {
  border-color: var(--primary-500);
  box-shadow: var(--shadow-md);
}

/* Hình ảnh sản phẩm */
.product-image {
  display: block;
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  background-color: var(--gray-100);
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

/* Zoom hình khi hover */
.product-card:hover .product-image img {
  transform: scale(1.05);
}

/* Badge giảm giá */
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

/* Thông tin sản phẩm */
.product-info {
  padding: var(--space-4);
}

/* Tên sản phẩm - Giới hạn 2 dòng */
.product-name {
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

.product-name:hover {
  color: var(--primary-600);
}

/* Thương hiệu */
.product-brand {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-bottom: var(--space-2);
}

/* Rating */
.product-rating {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-bottom: var(--space-2);
  min-height: 20px;
}

.stars {
  display: flex;
}

.star {
  font-size: var(--text-sm);
  color: var(--gray-300);
}

.star.filled {
  color: var(--warning);
}

.rating-count {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.no-rating {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  font-style: italic;
}

/* Giá */
.product-price {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

/* Giá sale - Màu đỏ nổi bật */
.price-sale {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--error);
}

/* Giá gốc khi có sale - Gạch ngang */
.price-original {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  text-decoration: line-through;
}

/* Giá bình thường (không có sale) */
.product-price span:not(.price-original):not(.price-sale) {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--primary-600);
}

.product-actions {
  margin-top: auto;
}

/* ===== LIST MODE - Hiển thị dạng danh sách ===== */
.product-card.list-mode {
  display: flex;
  flex-direction: row;
}

.product-card.list-mode .product-image {
  width: 180px;
  min-width: 180px;
  aspect-ratio: 1;
}

.product-card.list-mode .product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.product-card.list-mode .product-name {
  font-size: var(--text-base);
  min-height: auto;
  -webkit-line-clamp: 1;
}

.product-card.list-mode .product-actions {
  margin-top: var(--space-3);
}

.product-card.list-mode .product-actions .btn {
  width: auto;
}

/* Responsive - Mobile: List mode chuyển thành grid */
@media (max-width: 640px) {
  .product-card.list-mode {
    flex-direction: column;
  }

  .product-card.list-mode .product-image {
    width: 100%;
  }
}
</style>
