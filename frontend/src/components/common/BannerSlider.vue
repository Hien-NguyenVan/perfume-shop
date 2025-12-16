<!--
  BannerSlider.vue - Component Carousel/Slider cho banner quảng cáo
  Tự động chuyển slide với các nút điều hướng và dots indicator
-->
<template>
  <div v-if="banners.length > 0" class="banner-slider">
    <div class="slider-container">
      <!-- Track chứa các slides, di chuyển bằng transform -->
      <div
        class="slider-track"
        :style="{ transform: `translateX(-${currentIndex * 100}%)` }"
      >
        <div
          v-for="(banner, index) in banners"
          :key="banner._id"
          class="slide"
        >
          <!-- Banner có link -->
          <a
            v-if="banner.link"
            :href="banner.link"
            class="slide-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img :src="banner.url || banner.image" :alt="banner.campaignName || banner.title || `Banner ${index + 1}`" class="slide-image" />
          </a>
          <!-- Banner không có link -->
          <div v-else class="slide-content">
            <img :src="banner.url || banner.image" :alt="banner.campaignName || banner.title || `Banner ${index + 1}`" class="slide-image" />
          </div>
        </div>
      </div>

      <!-- Navigation Arrows - Nút điều hướng trái/phải -->
      <button
        v-if="banners.length > 1"
        class="slider-nav slider-nav-prev"
        @click="prevSlide"
        aria-label="Previous"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button
        v-if="banners.length > 1"
        class="slider-nav slider-nav-next"
        @click="nextSlide"
        aria-label="Next"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>

      <!-- Dots Indicator - Chấm chỉ vị trí slide -->
      <div v-if="banners.length > 1" class="slider-dots">
        <button
          v-for="(banner, index) in banners"
          :key="index"
          class="dot"
          :class="{ active: currentIndex === index }"
          @click="goToSlide(index)"
          :aria-label="`Go to slide ${index + 1}`"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho BannerSlider component
 * Quản lý autoplay và điều hướng slides
 */
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  banners: {
    type: Array,
    default: () => []
  },
  autoplay: {
    type: Boolean,
    default: true  // Tự động chuyển slide
  },
  interval: {
    type: Number,
    default: 5000  // Thời gian giữa các slide (ms)
  }
})

const currentIndex = ref(0)          // Index slide hiện tại
let autoplayInterval = null          // Interval reference

/**
 * Chuyển đến slide tiếp theo
 */
const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % props.banners.length
}

/**
 * Chuyển đến slide trước
 */
const prevSlide = () => {
  currentIndex.value = (currentIndex.value - 1 + props.banners.length) % props.banners.length
}

/**
 * Chuyển đến slide cụ thể
 */
const goToSlide = (index) => {
  currentIndex.value = index
}

/**
 * Bắt đầu autoplay
 */
const startAutoplay = () => {
  if (props.autoplay && props.banners.length > 1) {
    autoplayInterval = setInterval(nextSlide, props.interval)
  }
}

/**
 * Dừng autoplay
 */
const stopAutoplay = () => {
  if (autoplayInterval) {
    clearInterval(autoplayInterval)
    autoplayInterval = null
  }
}

// Lifecycle hooks
onMounted(() => {
  startAutoplay()
})

onUnmounted(() => {
  stopAutoplay()
})
</script>

<style scoped>
.banner-slider {
  width: 100%;
  margin: 0 auto;
}

.slider-container {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-lg);
}

/* Track chứa các slides */
.slider-track {
  display: flex;
  transition: transform 0.5s ease-in-out;
}

.slide {
  min-width: 100%;
  flex-shrink: 0;
}

.slide-link,
.slide-content {
  display: block;
  width: 100%;
  position: relative;
  padding-bottom: 42.86%; /* Tỷ lệ 21:9 */
  overflow: hidden;
}

.slide-image {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
}

/* Nút điều hướng trái/phải */
.slider-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: var(--text-primary);
  box-shadow: var(--shadow-md);
  transition: all 0.2s ease;
  z-index: 10;
}

.slider-nav:hover {
  background-color: white;
  transform: translateY(-50%) scale(1.05);
}

.slider-nav-prev {
  left: var(--space-4);
}

.slider-nav-next {
  right: var(--space-4);
}

/* Dots indicator */
.slider-dots {
  position: absolute;
  bottom: var(--space-4);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: var(--space-2);
  z-index: 10;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: none;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.2s ease;
}

.dot:hover {
  background-color: rgba(255, 255, 255, 0.8);
}

/* Dot active - Dạng pill */
.dot.active {
  background-color: white;
  width: 24px;
  border-radius: 5px;
}

/* Responsive - Tablet */
@media (max-width: 768px) {
  .slide-link,
  .slide-content {
    padding-bottom: 56.25%; /* Tỷ lệ 16:9 */
  }

  .slider-nav {
    width: 36px;
    height: 36px;
  }

  .slider-nav-prev {
    left: var(--space-2);
  }

  .slider-nav-next {
    right: var(--space-2);
  }

  .slider-nav svg {
    width: 20px;
    height: 20px;
  }
}

/* Responsive - Mobile */
@media (max-width: 480px) {
  .slider-nav {
    width: 32px;
    height: 32px;
  }

  .slider-nav svg {
    width: 18px;
    height: 18px;
  }

  .dot {
    width: 8px;
    height: 8px;
  }

  .dot.active {
    width: 20px;
  }
}
</style>
