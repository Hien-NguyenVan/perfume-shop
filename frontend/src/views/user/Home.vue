<!--
  Home.vue - Trang chủ website
  Hiển thị: Banner slider, Voucher, Danh mục, Sản phẩm nổi bật, Bán chạy
-->
<template>
  <div class="home">
    <!-- Banner Slider -->
    <section v-if="banners.length > 0" class="banner-section">
      <BannerSlider :banners="banners" :autoplay="true" :interval="5000" />
    </section>

    <!-- Hero Section -->
    <section class="hero">
      <video class="hero-video" autoplay muted loop playsinline>
        <source :src="`${API_URL}/uploads/video.mp4`" type="video/mp4" />
      </video>
      <div class="hero-overlay"></div>
      <div class="container">
        <div class="hero-content">
          <p class="hero-tagline">Luxury Perfume Collection</p>
          <h1 class="hero-title">Nước Hoa Chính Hãng</h1>
          <div class="hero-divider"></div>
          <p class="hero-subtitle">
            Khám phá bộ sưu tập nước hoa cao cấp từ các thương hiệu nổi tiếng thế giới
          </p>
          <router-link to="/search" class="btn-luxury">
            Khám phá ngay
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14"/>
              <path d="m12 5 7 7-7 7"/>
            </svg>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Vouchers Section -->
    <section v-if="publicVouchers.length > 0" class="section vouchers-section">
      <div class="container">
        <div class="section-header">
          <span class="section-label">Special Offers</span>
          <h2 class="section-title">Ưu Đãi Đặc Biệt</h2>
        </div>
        <div class="vouchers-slider">
          <button
            class="slider-nav slider-nav-prev"
            @click="scrollVouchers('left')"
            :disabled="voucherScrollLeft <= 5"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div class="vouchers-track" ref="vouchersTrackRef" @scroll="updateVoucherScroll">
            <VoucherCard
              v-for="voucher in publicVouchers"
              :key="voucher._id"
              :voucher="voucher"
              :show-usage="true"
              class="voucher-slide"
            />
          </div>
          <button
            class="slider-nav slider-nav-next"
            @click="scrollVouchers('right')"
            :disabled="voucherScrollMax > 0 && voucherScrollLeft >= voucherScrollMax - 5"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-label">Categories</span>
          <h2 class="section-title">Danh Mục Sản Phẩm</h2>
        </div>
        <div class="categories-slider">
          <button
            class="slider-nav slider-nav-prev"
            @click="scrollCategories('left')"
            :disabled="categoryScrollLeft <= 5"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div class="categories-track" ref="categoriesTrackRef" @scroll="updateCategoryScroll">
            <router-link
              v-for="category in categories"
              :key="category._id"
              :to="`/category/${category.slug}`"
              class="category-card"
            >
              <div class="category-image">
                <img :src="category.image || '/placeholder.jpg'" :alt="category.name" />
              </div>
              <h3 class="category-name">{{ category.name }}</h3>
            </router-link>
          </div>
          <button
            class="slider-nav slider-nav-next"
            @click="scrollCategories('right')"
            :disabled="categoryScrollMax > 0 && categoryScrollLeft >= categoryScrollMax - 5"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="section section-dark">
      <div class="container">
        <div class="section-header light">
          <span class="section-label">Featured</span>
          <h2 class="section-title">Sản Phẩm Nổi Bật</h2>
        </div>
        <div v-if="loading" class="loading-container">
          <div class="spinner"></div>
        </div>
        <div v-else class="grid grid-4">
          <ProductCard
            v-for="product in featuredProducts"
            :key="product._id"
            :product="product"
          />
        </div>
      </div>
    </section>

    <!-- Best Sellers -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="section-label">Best Sellers</span>
          <h2 class="section-title">Bán Chạy Nhất</h2>
        </div>
        <div v-if="loading" class="loading-container">
          <div class="spinner"></div>
        </div>
        <div v-else class="grid grid-4">
          <ProductCard
            v-for="product in bestSellers"
            :key="product._id"
            :product="product"
          />
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="section features-luxury">
      <div class="container">
        <div class="features-grid">
          <div class="feature-item">
            <div class="feature-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M5 12h14"/>
                <path d="m12 5 7 7-7 7"/>
              </svg>
            </div>
            <div class="feature-content">
              <h4>Miễn Phí Vận Chuyển</h4>
              <p>Đơn hàng từ 500.000đ</p>
            </div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
            </div>
            <div class="feature-content">
              <h4>100% Chính Hãng</h4>
              <p>Cam kết hàng thật</p>
            </div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"/>
                <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9"/>
                <path d="M12 3v6"/>
              </svg>
            </div>
            <div class="feature-content">
              <h4>Đổi Trả 7 Ngày</h4>
              <p>Đổi trả miễn phí</p>
            </div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
            </div>
            <div class="feature-content">
              <h4>Hỗ Trợ 24/7</h4>
              <p>Tư vấn tận tình</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang Home
 * - Fetch dữ liệu: banners, categories, sản phẩm, vouchers
 * - Xử lý slider scroll cho vouchers và categories
 */
import { ref, onMounted, nextTick } from 'vue'
import { productAPI, categoryAPI, voucherAPI, bannerAPI } from '@/services/api'
import ProductCard from '@/components/product/ProductCard.vue'
import VoucherCard from '@/components/voucher/VoucherCard.vue'
import BannerSlider from '@/components/common/BannerSlider.vue'

// State dữ liệu trang chủ
const categories = ref([])
const featuredProducts = ref([])
const bestSellers = ref([])
const publicVouchers = ref([])
const banners = ref([])
const loading = ref(true)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Vouchers slider
const vouchersTrackRef = ref(null)
const voucherScrollLeft = ref(0)
const voucherScrollMax = ref(0)

const scrollVouchers = (direction) => {
  const track = vouchersTrackRef.value
  if (!track) return
  const card = track.querySelector('.voucher-slide')
  const scrollAmount = card ? card.offsetWidth + 24 : 300
  if (direction === 'left') {
    track.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
  } else {
    track.scrollBy({ left: scrollAmount, behavior: 'smooth' })
  }
  setTimeout(() => updateVoucherScroll(), 350)
}

const updateVoucherScroll = () => {
  const track = vouchersTrackRef.value
  if (!track) return
  voucherScrollLeft.value = Math.round(track.scrollLeft)
  voucherScrollMax.value = Math.round(track.scrollWidth - track.clientWidth)
}

// Categories slider
const categoriesTrackRef = ref(null)
const categoryScrollLeft = ref(0)
const categoryScrollMax = ref(0)

const scrollCategories = (direction) => {
  const track = categoriesTrackRef.value
  if (!track) return
  // Scroll by one card width + gap
  const card = track.querySelector('.category-card')
  const scrollAmount = card ? card.offsetWidth + 16 : 250
  if (direction === 'left') {
    track.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
  } else {
    track.scrollBy({ left: scrollAmount, behavior: 'smooth' })
  }
  // Update scroll position after animation
  setTimeout(() => updateCategoryScroll(), 350)
}

const updateCategoryScroll = () => {
  const track = categoriesTrackRef.value
  if (!track) return
  categoryScrollLeft.value = Math.round(track.scrollLeft)
  categoryScrollMax.value = Math.round(track.scrollWidth - track.clientWidth)
}

const fetchData = async () => {
  loading.value = true
  try {
    const [categoriesRes, featuredRes, bestSellersRes, vouchersRes, bannersRes] = await Promise.all([
      categoryAPI.getAll({ active: true }),
      productAPI.getFeatured(8),
      productAPI.getBestSellers(8),
      voucherAPI.getPublic(),
      bannerAPI.getActive()
    ])

    categories.value = categoriesRes.data
    featuredProducts.value = featuredRes.data
    bestSellers.value = bestSellersRes.data
    publicVouchers.value = vouchersRes.data || []
    banners.value = bannersRes.data || []
  } catch (error) {
    console.error('Fetch data error:', error)
  } finally {
    loading.value = false
    // Wait for DOM to render then update scroll values
    setTimeout(() => {
      updateCategoryScroll()
      updateVoucherScroll()
    }, 100)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
/* Luxury Color Variables */
.home {
  --gold: #C9A962;
  --gold-light: #D4BC7E;
  --gold-dark: #A88B4A;
  --dark: #1A1A1A;
  --dark-light: #2D2D2D;
  --cream: #FAF8F5;
}

/* Hero Section */
.hero {
  position: relative;
  width: 80%;
  max-width: 1600px;
  margin: 0 auto;
  margin-top: var(--space-6);
  color: white;
  padding: var(--space-16) 0;
  text-align: center;
  overflow: hidden;
  border-radius: 4px;
}

.hero-video {
  position: absolute;
  top: 50%;
  left: 50%;
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  transform: translate(-50%, -50%);
  object-fit: cover;
  z-index: -2;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.7));
  z-index: -1;
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-tagline {
  font-size: var(--text-sm);
  text-transform: uppercase;
  letter-spacing: 4px;
  color: var(--gold);
  margin-bottom: var(--space-4);
}

.hero-title {
  font-size: 48px;
  font-weight: 300;
  letter-spacing: 2px;
  margin-bottom: var(--space-4);
  color: white;
  text-transform: uppercase;
}

.hero-divider {
  width: 60px;
  height: 1px;
  background: var(--gold);
  margin: var(--space-6) auto;
}

.hero-subtitle {
  font-size: var(--text-base);
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: var(--space-8);
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
  font-weight: 300;
  line-height: 1.8;
}

.btn-luxury {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-8);
  background: transparent;
  border: 1px solid var(--gold);
  color: var(--gold);
  font-size: var(--text-sm);
  text-transform: uppercase;
  letter-spacing: 2px;
  text-decoration: none;
  transition: all 0.3s ease;
}

.btn-luxury:hover {
  background: var(--gold);
  color: var(--dark);
}

/* Banner Section */
.banner-section {
  width: 80%;
  max-width: 1600px;
  margin: 0 auto;
  padding: var(--space-6) 0;
}

/* Section Headers */
.section-header {
  text-align: center;
  margin-bottom: var(--space-10);
}

.section-header.light .section-label {
  color: var(--gold);
}

.section-header.light .section-title {
  color: white;
}

.section-label {
  display: block;
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 3px;
  color: var(--gold-dark);
  margin-bottom: var(--space-2);
}

.section-title {
  font-size: var(--text-2xl);
  font-weight: 400;
  letter-spacing: 1px;
  color: var(--dark);
  position: relative;
  display: inline-block;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -12px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 1px;
  background: var(--gold);
}

/* Section Dark */
.section-dark {
  background: var(--dark);
}

/* Categories Slider */
.categories-slider {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.categories-track {
  flex: 1;
  display: flex;
  gap: var(--space-5);
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding: var(--space-2) 0;
}

.categories-track::-webkit-scrollbar {
  display: none;
}

.categories-slider .slider-nav {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--border-medium);
  cursor: pointer;
  color: var(--text-primary);
  transition: all 0.3s ease;
}

.categories-slider .slider-nav:hover:not(:disabled) {
  border-color: var(--gold);
  color: var(--gold);
}

.categories-slider .slider-nav:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.category-card {
  display: block;
  flex-shrink: 0;
  width: calc((100% - 3 * var(--space-5)) / 4);
  min-width: 220px;
  text-decoration: none;
  text-align: center;
  padding: var(--space-5);
  background: white;
  border: 1px solid var(--border-light);
  transition: all 0.3s ease;
}

.category-card:hover {
  border-color: var(--gold);
  box-shadow: 0 10px 40px rgba(0,0,0,0.08);
}

.category-card:hover .category-image img {
  transform: scale(1.05);
}

.category-image {
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  margin-bottom: var(--space-4);
  background-color: var(--cream);
}

.category-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.category-name {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--dark);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: var(--space-12);
}

/* Features Luxury */
.features-luxury {
  background: var(--dark);
  padding: var(--space-16) 0;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-8);
}

.features-luxury .feature-item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-6);
  border: 1px solid rgba(255,255,255,0.1);
  transition: all 0.3s ease;
}

.features-luxury .feature-item:hover {
  border-color: var(--gold);
}

.features-luxury .feature-icon {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--gold);
  color: var(--gold);
}

.features-luxury .feature-content h4 {
  font-size: var(--text-sm);
  font-weight: 500;
  color: white;
  margin-bottom: var(--space-1);
  letter-spacing: 0.5px;
}

.features-luxury .feature-content p {
  font-size: var(--text-xs);
  color: rgba(255,255,255,0.6);
  margin: 0;
}

/* Vouchers */
.vouchers-section {
  background: var(--cream);
}

.vouchers-slider {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.vouchers-track {
  flex: 1;
  display: flex;
  gap: var(--space-5);
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding: var(--space-2) 0;
}

.vouchers-track::-webkit-scrollbar {
  display: none;
}

.vouchers-slider .slider-nav {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border: 1px solid var(--border-medium);
  cursor: pointer;
  color: var(--text-primary);
  transition: all 0.3s ease;
}

.vouchers-slider .slider-nav:hover:not(:disabled) {
  border-color: var(--gold);
  color: var(--gold);
}

.vouchers-slider .slider-nav:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.voucher-slide {
  flex-shrink: 0;
  width: calc((100% - var(--space-5)) / 2);
  min-width: 400px;
}

/* Responsive */
@media (max-width: 1024px) {
  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 32px;
  }

  .voucher-slide {
    min-width: 280px;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }

  .features-luxury .feature-item {
    justify-content: center;
    text-align: center;
    flex-direction: column;
  }
}
</style>
