<!--
  Loading.vue - Component hiển thị trạng thái loading
  Có 2 chế độ: overlay (phủ toàn màn hình) và inline (trong container)
-->
<template>
  <div class="loading" :class="{ 'loading-overlay': overlay, 'loading-inline': !overlay }">
    <div class="loading-spinner">
      <!-- Spinner animation -->
      <div class="spinner"></div>
      <!-- Text hiển thị bên dưới (tùy chọn) -->
      <p v-if="text" class="loading-text">{{ text }}</p>
    </div>
  </div>
</template>

<script setup>
/**
 * Props:
 * - overlay: Boolean - Nếu true, loading sẽ phủ toàn màn hình
 * - text: String - Text hiển thị bên dưới spinner
 */
defineProps({
  overlay: {
    type: Boolean,
    default: false
  },
  text: {
    type: String,
    default: ''
  }
})
</script>

<style scoped>
/* Chế độ overlay - Phủ toàn màn hình */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--z-modal);
}

/* Chế độ inline - Trong container */
.loading-inline {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8);
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

/* Spinner animation */
.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--gray-200);
  border-top-color: var(--primary-600);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

/* Keyframes cho animation xoay */
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
