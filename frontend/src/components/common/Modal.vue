<!--
  Modal.vue - Component Modal/Dialog
  Sử dụng v-model để điều khiển hiển thị
  Có nhiều kích thước: sm, md, lg, xl
-->
<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal-overlay" @click.self="closeOnOverlay && close()">
        <div class="modal" :class="[`modal-${size}`]">
          <!-- Header với tiêu đề và nút đóng -->
          <div v-if="title || showClose" class="modal-header">
            <h3 class="modal-title">{{ title }}</h3>
            <button v-if="showClose" @click="close" class="modal-close">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" x2="6" y1="6" y2="18"/>
                <line x1="6" x2="18" y1="6" y2="18"/>
              </svg>
            </button>
          </div>

          <!-- Body - Nội dung chính của modal -->
          <div class="modal-body">
            <slot></slot>
          </div>

          <!-- Footer - Các nút hành động (slot tùy chọn) -->
          <div v-if="$slots.footer" class="modal-footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
/**
 * Props:
 * - modelValue: Boolean - Điều khiển hiển thị modal (v-model)
 * - title: String - Tiêu đề modal
 * - size: String - Kích thước (sm, md, lg, xl)
 * - showClose: Boolean - Hiển thị nút đóng
 * - closeOnOverlay: Boolean - Đóng khi click vào overlay
 */
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg', 'xl'].includes(v)
  },
  showClose: {
    type: Boolean,
    default: true
  },
  closeOnOverlay: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'close'])

/**
 * Đóng modal
 * Emit sự kiện update:modelValue và close
 */
const close = () => {
  emit('update:modelValue', false)
  emit('close')
}
</script>

<style scoped>
/* Overlay - Lớp phủ mờ phía sau modal */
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
  z-index: var(--z-modal);
  padding: var(--space-4);
}

/* Modal container */
.modal {
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* Kích thước modal */
.modal-sm { width: 100%; max-width: 400px; }
.modal-md { width: 100%; max-width: 500px; }
.modal-lg { width: 100%; max-width: 700px; }
.modal-xl { width: 100%; max-width: 900px; }

/* Header */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-6);
  border-bottom: 1px solid var(--border-light);
}

.modal-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  margin: 0;
}

.modal-close {
  padding: var(--space-1);
  color: var(--text-tertiary);
  transition: color var(--transition-fast);
}

.modal-close:hover {
  color: var(--text-primary);
}

/* Body */
.modal-body {
  padding: var(--space-6);
  overflow-y: auto;
}

/* Footer */
.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--border-light);
}

/* Animation khi mở/đóng modal */
.modal-enter-active,
.modal-leave-active {
  transition: all 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: scale(0.95);
}
</style>
