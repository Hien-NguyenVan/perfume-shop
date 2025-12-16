<!--
  VoucherCard.vue - Component hiển thị thẻ voucher
  Hiển thị thông tin mã giảm giá với khả năng chọn (selectable)
-->
<template>
  <div
    class="voucher-card"
    :class="{
      'voucher-card--disabled': isDisabled,
      'voucher-card--selected': isSelected,
      'voucher-card--selectable': selectable && !isDisabled
    }"
    @click="handleClick"
  >
    <!-- Phần bên trái - Hiển thị giá trị giảm -->
    <div class="voucher-left">
      <div class="voucher-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 5H3a2 2 0 0 0-2 2v4a2 2 0 0 1 2 2 2 2 0 0 1-2 2v4a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2v-4a2 2 0 0 1-2-2 2 2 0 0 1 2-2V7a2 2 0 0 0-2-2Z"/>
          <path d="M7 5v2"/>
          <path d="M7 11v2"/>
          <path d="M7 17v2"/>
        </svg>
      </div>
      <div class="voucher-value">
        <span class="value-number">{{ formattedValue }}</span>
        <span v-if="voucher.type === 'percent'" class="value-unit">%</span>
        <span v-else class="value-unit">đ</span>
      </div>
    </div>

    <!-- Đường kẻ ngăn cách dạng đứt đoạn -->
    <div class="voucher-divider"></div>

    <!-- Phần bên phải - Thông tin chi tiết -->
    <div class="voucher-right">
      <div class="voucher-info">
        <!-- Mã voucher -->
        <span class="voucher-code">{{ voucher.code }}</span>
        <!-- Mô tả -->
        <p v-if="voucher.description" class="voucher-description">{{ voucher.description }}</p>
        <!-- Điều kiện sử dụng -->
        <div class="voucher-conditions">
          <span v-if="voucher.minOrderValue > 0" class="condition">
            Đơn tối thiểu {{ formatPrice(voucher.minOrderValue) }}
          </span>
          <span v-if="voucher.type === 'percent' && voucher.maxDiscount" class="condition">
            Giảm tối đa {{ formatPrice(voucher.maxDiscount) }}
          </span>
        </div>
      </div>

      <!-- Footer - Hạn sử dụng và số lượt còn lại -->
      <div class="voucher-footer">
        <span class="voucher-expiry">
          HSD: {{ formatDate(voucher.endDate) }}
        </span>
        <span v-if="showUsage && voucher.usageLimit" class="voucher-usage">
          Còn {{ remainingUsage }} lượt
        </span>
      </div>

      <!-- Lý do không thể sử dụng -->
      <div v-if="disabledReason" class="voucher-disabled-reason">
        {{ disabledReason }}
      </div>
    </div>

    <!-- Indicator khi đã chọn -->
    <div v-if="isSelected" class="voucher-selected-indicator">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho VoucherCard component
 * Xử lý logic hiển thị và validate voucher
 */
import { computed } from 'vue'

const props = defineProps({
  voucher: {
    type: Object,
    required: true
  },
  orderTotal: {
    type: Number,
    default: 0  // Tổng đơn hàng để kiểm tra điều kiện
  },
  selectable: {
    type: Boolean,
    default: false  // Có cho phép chọn không
  },
  isSelected: {
    type: Boolean,
    default: false  // Đang được chọn
  },
  showUsage: {
    type: Boolean,
    default: true  // Hiển thị số lượt còn lại
  }
})

const emit = defineEmits(['select'])

/**
 * Số lượt sử dụng còn lại
 */
const remainingUsage = computed(() => {
  if (!props.voucher.usageLimit) return null
  return props.voucher.usageLimit - (props.voucher.usedCount || 0)
})

/**
 * Kiểm tra đã hết lượt sử dụng chưa
 */
const isOutOfUsage = computed(() => {
  if (!props.voucher.usageLimit) return false
  return (props.voucher.usedCount || 0) >= props.voucher.usageLimit
})

/**
 * Kiểm tra đơn hàng có đủ điều kiện tối thiểu không
 */
const isBelowMinOrder = computed(() => {
  if (!props.selectable || !props.voucher.minOrderValue) return false
  return props.orderTotal < props.voucher.minOrderValue
})

/**
 * Kiểm tra voucher đã hết hạn chưa
 */
const isExpired = computed(() => {
  return new Date() > new Date(props.voucher.endDate)
})

/**
 * Kiểm tra voucher có bị disabled không
 */
const isDisabled = computed(() => {
  return isOutOfUsage.value || isBelowMinOrder.value || isExpired.value
})

/**
 * Lý do không thể sử dụng voucher
 */
const disabledReason = computed(() => {
  if (isOutOfUsage.value) return 'Mã đã hết lượt sử dụng'
  if (isBelowMinOrder.value) {
    const diff = props.voucher.minOrderValue - props.orderTotal
    return `Cần thêm ${formatPrice(diff)} để sử dụng`
  }
  if (isExpired.value) return 'Mã đã hết hạn'
  return null
})

/**
 * Format giá trị voucher (rút gọn cho số lớn)
 */
const formattedValue = computed(() => {
  if (props.voucher.type === 'percent') {
    return props.voucher.value
  }
  return formatShortPrice(props.voucher.value)
})

/**
 * Format giá ngắn gọn (500K, 1TR)
 */
const formatShortPrice = (price) => {
  if (price >= 1000000) {
    return `${(price / 1000000).toFixed(price % 1000000 === 0 ? 0 : 1)}TR`
  }
  if (price >= 1000) {
    return `${(price / 1000).toFixed(price % 1000 === 0 ? 0 : 0)}K`
  }
  return price.toString()
}

/**
 * Format giá tiền VND đầy đủ
 */
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

/**
 * Format ngày tháng
 */
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN')
}

/**
 * Xử lý click chọn voucher
 */
const handleClick = () => {
  if (props.selectable && !isDisabled.value) {
    emit('select', props.voucher)
  }
}
</script>

<style scoped>
/* Card container */
.voucher-card {
  display: flex;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
  position: relative;
  transition: all 0.2s ease;
}

/* Selectable state - Có thể click để chọn */
.voucher-card--selectable {
  cursor: pointer;
}

.voucher-card--selectable:hover {
  border-color: #C9A962;
  box-shadow: var(--shadow-sm);
}

/* Selected state - Đã được chọn */
.voucher-card--selected {
  border-color: #C9A962;
  background-color: #FAF8F5;
}

/* Disabled state - Không thể sử dụng */
.voucher-card--disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.voucher-card--disabled:hover {
  border-color: var(--border-light);
  box-shadow: none;
}

/* Phần bên trái - Màu vàng gold */
.voucher-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
  background-color: #C9A962;
  color: #1A1A1A;
  width: 100px;
  flex-shrink: 0;
}

.voucher-card--disabled .voucher-left {
  background-color: var(--gray-400);
}

.voucher-icon {
  margin-bottom: var(--space-2);
}

.voucher-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
  text-align: center;
  width: 100%;
}

.value-number {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  white-space: nowrap;
}

.value-unit {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
}

/* Đường kẻ ngăn cách dạng đứt đoạn */
.voucher-divider {
  width: 1px;
  background: repeating-linear-gradient(
    to bottom,
    var(--border-light) 0px,
    var(--border-light) 4px,
    transparent 4px,
    transparent 8px
  );
}

/* Phần bên phải */
.voucher-right {
  flex: 1;
  padding: var(--space-3) var(--space-4);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.voucher-info {
  margin-bottom: var(--space-2);
}

/* Mã voucher */
.voucher-code {
  font-family: var(--font-accent);
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  letter-spacing: 0.5px;
}

.voucher-description {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: var(--space-1) 0 0;
  line-height: var(--leading-normal);
}

/* Điều kiện sử dụng */
.voucher-conditions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.condition {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  background-color: var(--gray-100);
  padding: 2px var(--space-2);
  border-radius: var(--radius-sm);
}

/* Footer */
.voucher-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.voucher-expiry {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.voucher-usage {
  font-size: var(--text-xs);
  color: var(--warning);
  font-weight: var(--font-medium);
}

/* Lý do không thể sử dụng */
.voucher-disabled-reason {
  font-size: var(--text-xs);
  color: var(--error);
  margin-top: var(--space-2);
  padding: var(--space-1) var(--space-2);
  background-color: rgba(239, 68, 68, 0.1);
  border-radius: var(--radius-sm);
}

/* Indicator khi đã chọn - Dấu check */
.voucher-selected-indicator {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #C9A962;
  color: #1A1A1A;
  border-radius: 50%;
}

/* Responsive - Mobile */
@media (max-width: 640px) {
  .voucher-left {
    width: 80px;
    padding: var(--space-3);
  }

  .value-number {
    font-size: var(--text-lg);
  }

  .voucher-right {
    padding: var(--space-2) var(--space-3);
  }

  .voucher-code {
    font-size: var(--text-sm);
  }
}
</style>
