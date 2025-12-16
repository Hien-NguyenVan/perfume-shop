<!--
  ProductDetail.vue - Trang chi tiết sản phẩm
  Hiển thị hình ảnh, thông tin, giá, đánh giá và sản phẩm liên quan
-->
<template>
  <div class="product-detail-page">
    <div class="container py-6">
      <!-- Loading -->
      <Loading v-if="loading" />

      <template v-else-if="product">
        <!-- Breadcrumb -->
        <nav class="breadcrumb">
          <router-link to="/">Trang chủ</router-link>
          <span class="separator">/</span>
          <router-link v-if="product.category" :to="`/category/${product.category.slug}`">
            {{ product.category.name }}
          </router-link>
          <span class="separator">/</span>
          <span>{{ product.name }}</span>
        </nav>

        <!-- Product Info -->
        <div class="product-main">
          <!-- Product Images -->
          <div class="product-gallery">
            <div class="main-image">
              <img :src="selectedImage || '/placeholder.jpg'" :alt="product.name" />
              <span v-if="discountPercent > 0" class="discount-badge">
                -{{ discountPercent }}%
              </span>
            </div>
            <div class="image-thumbs" v-if="product.images?.length > 1">
              <button
                v-for="(image, index) in product.images"
                :key="index"
                @click="selectedImage = image"
                :class="['thumb', { active: selectedImage === image }]"
              >
                <img :src="image" :alt="`${product.name} ${index + 1}`" />
              </button>
            </div>
          </div>

          <!-- Product Info -->
          <div class="product-info">
            <div class="product-brand" v-if="product.brand">
              {{ product.brand }}
            </div>

            <h1 class="product-name">{{ product.name }}</h1>

            <div class="product-rating" v-if="product.rating > 0">
              <div class="stars">
                <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= product.rating }">
                  ★
                </span>
              </div>
              <span class="rating-text">
                {{ product.rating.toFixed(1) }} ({{ product.reviewCount }} đánh giá)
              </span>
            </div>

            <div class="product-price">
              <span v-if="product.salePrice && product.salePrice < product.price" class="price-sale">
                {{ formatPrice(product.salePrice) }}
              </span>
              <span :class="{ 'price-original': product.salePrice && product.salePrice < product.price }">
                {{ formatPrice(product.price) }}
              </span>
            </div>

            <div class="product-meta">
              <div class="meta-item">
                <span class="meta-label">Dung tích:</span>
                <span class="meta-value">{{ product.volume }}</span>
              </div>
              <div class="meta-item" v-if="product.concentration">
                <span class="meta-label">Nồng độ:</span>
                <span class="meta-value">{{ product.concentration }}</span>
              </div>
              <div class="meta-item" v-if="product.origin">
                <span class="meta-label">Xuất xứ:</span>
                <span class="meta-value">{{ product.origin }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Tình trạng:</span>
                <span :class="['meta-value', product.stock > 0 ? 'in-stock' : 'out-of-stock']">
                  {{ product.stock > 0 ? `Còn ${product.stock} sản phẩm` : 'Hết hàng' }}
                </span>
              </div>
            </div>

            <!-- Quantity -->
            <div class="quantity-section" v-if="product.stock > 0">
              <label class="quantity-label">Số lượng:</label>
              <div class="quantity-input">
                <button @click="decreaseQuantity" :disabled="quantity <= 1">-</button>
                <input type="number" v-model.number="quantity" min="1" :max="product.stock" />
                <button @click="increaseQuantity" :disabled="quantity >= product.stock">+</button>
              </div>
            </div>

            <!-- Actions -->
            <div class="product-actions">
              <button
                @click="addToCart"
                class="btn btn-primary btn-lg"
                :disabled="product.stock === 0"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="21" r="1"/>
                  <circle cx="20" cy="21" r="1"/>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
                {{ product.stock > 0 ? 'Thêm vào giỏ hàng' : 'Hết hàng' }}
              </button>
              <button @click="toggleWishlist" :class="['btn btn-outline btn-lg btn-icon', { active: isInWishlist }]">
                <svg width="20" height="20" viewBox="0 0 24 24" :fill="isInWishlist ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="product-tabs">
          <div class="tabs-header">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="['tab-btn', { active: activeTab === tab.id }]"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="tabs-content">
            <!-- Description Tab -->
            <div v-if="activeTab === 'description'" class="tab-panel">
              <div class="product-description">
                {{ product.description }}
              </div>
            </div>

            <!-- Reviews Tab -->
            <div v-if="activeTab === 'reviews'" class="tab-panel">
              <div class="reviews-section">
                <!-- Review Notice -->
                <div class="review-notice">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="16" x2="12" y2="12"/>
                    <line x1="12" y1="8" x2="12.01" y2="8"/>
                  </svg>
                  <p>Bạn cần mua và nhận hàng thành công để có thể đánh giá sản phẩm này.
                    <router-link to="/orders">Xem đơn hàng của bạn</router-link>
                  </p>
                </div>

                <!-- Reviews List -->
                <div class="reviews-list">
                  <h3 class="section-title">Đánh giá từ khách hàng ({{ reviews.length }})</h3>
                  <div v-if="reviews.length === 0" class="no-reviews">
                    Chưa có đánh giá nào
                  </div>
                  <div v-else>
                    <div v-for="review in reviews" :key="review._id" class="review-item">
                      <div class="review-header">
                        <div class="reviewer-info">
                          <span class="reviewer-name">{{ review.user?.name }}</span>
                          <span v-if="review.isVerified" class="verified-badge">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                            </svg>
                            Đã mua hàng
                          </span>
                          <div class="review-stars">
                            <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= review.rating }">
                              ★
                            </span>
                          </div>
                        </div>
                        <span class="review-date">{{ formatDate(review.createdAt) }}</span>
                      </div>
                      <p class="review-comment">{{ review.comment }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Related Products -->
        <div v-if="relatedProducts.length > 0" class="related-products">
          <h2 class="section-title">Sản phẩm liên quan</h2>
          <div class="products-grid">
            <ProductCard
              v-for="p in relatedProducts"
              :key="p._id"
              :product="p"
            />
          </div>
        </div>
      </template>

      <!-- Not Found -->
      <div v-else class="not-found">
        <h2>Không tìm thấy sản phẩm</h2>
        <router-link to="/" class="btn btn-primary">Về trang chủ</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang ProductDetail
 * - Fetch thông tin sản phẩm, reviews, sản phẩm liên quan
 * - Xử lý thêm vào giỏ hàng và wishlist
 * - Quản lý tabs mô tả và đánh giá
 */
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { productAPI, reviewAPI, wishlistAPI } from '@/services/api'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import ProductCard from '@/components/product/ProductCard.vue'
import Loading from '@/components/common/Loading.vue'

const route = useRoute()
const cartStore = useCartStore()
const authStore = useAuthStore()
const toastStore = useToastStore()

const loading = ref(true)
const product = ref(null)
const selectedImage = ref('')
const quantity = ref(1)
const activeTab = ref('description')
const reviews = ref([])
const relatedProducts = ref([])
const isInWishlist = ref(false)

const tabs = [
  { id: 'description', label: 'Mô tả sản phẩm' },
  { id: 'reviews', label: 'Đánh giá' }
]

const discountPercent = computed(() => {
  if (!product.value?.salePrice || product.value.salePrice >= product.value.price) return 0
  return Math.round(((product.value.price - product.value.salePrice) / product.value.price) * 100)
})

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN')
}

const fetchProduct = async () => {
  loading.value = true
  try {
    const response = await productAPI.getById(route.params.id)
    product.value = response.data
    selectedImage.value = product.value.images?.[0] || ''

    // Check wishlist status
    if (authStore.isAuthenticated) {
      checkWishlistStatus()
    }

    // Fetch related products
    fetchRelatedProducts()

    // Fetch reviews
    fetchReviews()
  } catch (error) {
    console.error('Error fetching product:', error)
    product.value = null
  } finally {
    loading.value = false
  }
}

const fetchRelatedProducts = async () => {
  if (!product.value?.category) return
  try {
    const response = await productAPI.getAll({
      category: product.value.category._id,
      limit: 4,
      exclude: product.value._id
    })
    relatedProducts.value = response.data.filter(p => p._id !== product.value._id).slice(0, 4)
  } catch (error) {
    console.error('Error fetching related products:', error)
  }
}

const fetchReviews = async () => {
  try {
    const response = await reviewAPI.getByProduct(route.params.id)
    reviews.value = response.data
  } catch (error) {
    console.error('Error fetching reviews:', error)
  }
}

const checkWishlistStatus = async () => {
  try {
    const response = await wishlistAPI.check(route.params.id)
    isInWishlist.value = response.inWishlist
  } catch (error) {
    console.error('Error checking wishlist:', error)
  }
}

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

const increaseQuantity = () => {
  if (quantity.value < product.value.stock) {
    quantity.value++
  }
}

const addToCart = async () => {
  try {
    await cartStore.addItem(product.value, quantity.value)
    toastStore.success('Đã thêm vào giỏ hàng')
  } catch (error) {
    // Error handled by store
  }
}

const toggleWishlist = async () => {
  if (!authStore.isAuthenticated) {
    toastStore.warning('Vui lòng đăng nhập để sử dụng tính năng này')
    return
  }

  try {
    if (isInWishlist.value) {
      await wishlistAPI.remove(product.value._id)
      isInWishlist.value = false
      toastStore.success('Đã xóa khỏi danh sách yêu thích')
    } else {
      await wishlistAPI.add({ productId: product.value._id })
      isInWishlist.value = true
      toastStore.success('Đã thêm vào danh sách yêu thích')
    }
  } catch (error) {
    // Error handled by API
  }
}

watch(() => route.params.id, () => {
  if (route.params.id) {
    fetchProduct()
  }
})

onMounted(() => {
  fetchProduct()
})
</script>

<style scoped>
.product-detail-page {
  min-height: calc(100vh - 140px);
  background-color: var(--bg-secondary);
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-6);
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  flex-wrap: wrap;
}

.breadcrumb a {
  color: var(--text-secondary);
  text-decoration: none;
}

.breadcrumb a:hover {
  color: var(--primary-600);
}

/* Product Main */
.product-main {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-8);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  margin-bottom: var(--space-6);
}

/* Gallery */
.product-gallery {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.main-image {
  position: relative;
  aspect-ratio: 1;
  background-color: var(--gray-100);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.discount-badge {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  background-color: var(--error);
  color: white;
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
}

.image-thumbs {
  display: flex;
  gap: var(--space-2);
}

.thumb {
  width: 80px;
  height: 80px;
  border: 2px solid var(--border-light);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.thumb:hover,
.thumb.active {
  border-color: var(--primary-600);
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Product Info */
.product-info {
  display: flex;
  flex-direction: column;
}

.product-brand {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: var(--space-2);
}

.product-name {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.product-rating {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.stars {
  display: flex;
}

.star {
  font-size: var(--text-lg);
  color: var(--gray-300);
}

.star.filled {
  color: var(--warning);
}

.rating-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.product-price {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.price-sale {
  font-family: var(--font-accent);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--error);
}

.price-original {
  font-size: var(--text-lg);
  color: var(--text-tertiary);
  text-decoration: line-through;
}

.product-price span:not(.price-original):not(.price-sale) {
  font-family: var(--font-accent);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--primary-600);
}

.product-meta {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.meta-item {
  display: flex;
  font-size: var(--text-sm);
}

.meta-label {
  color: var(--text-tertiary);
  min-width: 100px;
}

.meta-value {
  color: var(--text-primary);
  font-weight: var(--font-medium);
}

.meta-value.in-stock {
  color: var(--success);
}

.meta-value.out-of-stock {
  color: var(--error);
}

/* Quantity */
.quantity-section {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.quantity-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.quantity-input {
  display: flex;
  align-items: center;
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
}

.quantity-input button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: var(--text-lg);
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
  width: 60px;
  height: 40px;
  text-align: center;
  border: none;
  border-left: 1px solid var(--border-medium);
  border-right: 1px solid var(--border-medium);
  font-size: var(--text-base);
}

.quantity-input input::-webkit-inner-spin-button,
.quantity-input input::-webkit-outer-spin-button {
  -webkit-appearance: none;
}

/* Actions */
.product-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: auto;
}

.product-actions .btn-primary {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

.btn-icon {
  width: 52px;
  padding: 0;
}

.btn-icon.active {
  color: var(--error);
  border-color: var(--error);
}

/* Tabs */
.product-tabs {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-6);
}

.tabs-header {
  display: flex;
  border-bottom: 1px solid var(--border-light);
}

.tab-btn {
  flex: 1;
  padding: var(--space-4);
  background: transparent;
  border: none;
  font-family: var(--font-heading);
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  position: relative;
}

.tab-btn:hover {
  color: var(--text-primary);
}

.tab-btn.active {
  color: var(--primary-600);
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: var(--primary-600);
}

.tabs-content {
  padding: var(--space-6);
}

.product-description {
  color: var(--text-secondary);
  line-height: 1.8;
  white-space: pre-line;
}

/* Reviews */
.reviews-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.section-title {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

.review-form-section {
  padding-bottom: var(--space-6);
  border-bottom: 1px solid var(--border-light);
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.rating-select {
  display: flex;
  align-items: center;
  gap: var(--space-3);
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
  transition: color var(--transition-fast);
}

.star-btn:hover,
.star-btn.filled {
  color: var(--warning);
}

/* Review Notice */
.review-notice {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  background-color: var(--info-bg);
  border: 1px solid var(--info);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-6);
}

.review-notice svg {
  flex-shrink: 0;
  color: var(--info);
}

.review-notice p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.review-notice a {
  color: var(--primary-600);
  font-weight: var(--font-medium);
}

.verified-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--success);
  background-color: var(--success-bg);
  padding: 2px var(--space-2);
  border-radius: var(--radius-sm);
  margin-left: var(--space-2);
}

.no-reviews {
  text-align: center;
  color: var(--text-tertiary);
  padding: var(--space-6);
}

.review-item {
  padding: var(--space-4);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-3);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-2);
}

.reviewer-name {
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  display: block;
  margin-bottom: var(--space-1);
}

.review-stars .star {
  font-size: var(--text-sm);
}

.review-date {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.review-comment {
  color: var(--text-secondary);
  line-height: 1.6;
}

/* Related Products */
.related-products {
  margin-top: var(--space-6);
}

.related-products .section-title {
  margin-bottom: var(--space-4);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

/* Not Found */
.not-found {
  text-align: center;
  padding: var(--space-12);
}

.not-found h2 {
  font-family: var(--font-heading);
  margin-bottom: var(--space-4);
}

/* Responsive */
@media (max-width: 1024px) {
  .products-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .product-main {
    grid-template-columns: 1fr;
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .product-actions {
    flex-direction: column;
  }

  .btn-icon {
    width: 100%;
  }

  .products-grid {
    grid-template-columns: 1fr;
  }
}
</style>
