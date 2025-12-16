<!--
  VoucherManagement.vue - Trang quản lý mã giảm giá (voucher)
  CRUD voucher với các loại giảm giá theo % hoặc cố định
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Quản lý mã giảm giá</h1>
      <button v-if="isAdmin" class="btn btn-primary" @click="openModal()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Thêm mã giảm giá
      </button>
    </div>

    <!-- Filters -->
    <div class="card filters-card">
      <div class="filters">
        <div class="filter-group search-group">
          <input
            v-model="filters.search"
            type="text"
            class="form-input"
            placeholder="Tìm kiếm mã..."
            @input="debouncedFetch"
          />
        </div>

        <div class="filter-group">
          <select v-model="filters.type" class="form-select" @change="fetchVouchers">
            <option value="">Tất cả loại</option>
            <option value="percent">Giảm theo %</option>
            <option value="fixed">Giảm cố định</option>
          </select>
        </div>

        <div class="filter-group">
          <select v-model="filters.status" class="form-select" @change="fetchVouchers">
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Đã tắt</option>
            <option value="expired">Hết hạn</option>
          </select>
        </div>

        <button v-if="hasFilters" class="btn btn-secondary" @click="clearFilters">
          Xóa bộ lọc
        </button>
      </div>
    </div>

    <!-- Voucher List -->
    <div class="card">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Mô tả</th>
              <th>Loại giảm</th>
              <th>Giá trị</th>
              <th>Đơn tối thiểu</th>
              <th>Sử dụng</th>
              <th>Thời hạn</th>
              <th>Hiển thị</th>
              <th>Trạng thái</th>
              <th v-if="isAdmin">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td :colspan="isAdmin ? 10 : 9" class="text-center">
                <Loading />
              </td>
            </tr>
            <tr v-else-if="vouchers.length === 0">
              <td :colspan="isAdmin ? 10 : 9" class="text-center text-muted">
                Chưa có mã giảm giá nào
              </td>
            </tr>
            <tr v-for="voucher in vouchers" :key="voucher._id">
              <td>
                <code class="voucher-code">{{ voucher.code }}</code>
              </td>
              <td>
                <span class="voucher-desc">{{ voucher.description || '-' }}</span>
              </td>
              <td>
                <span class="type-badge" :class="`type-${voucher.type}`">
                  {{ getTypeText(voucher.type) }}
                </span>
              </td>
              <td>
                <span class="voucher-value">
                  {{ voucher.type === 'percent' ? `${voucher.value}%` : formatPrice(voucher.value) }}
                </span>
                <span v-if="voucher.type === 'percent' && voucher.maxDiscount" class="max-discount">
                  (Tối đa {{ formatPrice(voucher.maxDiscount) }})
                </span>
              </td>
              <td>{{ voucher.minOrderValue > 0 ? formatPrice(voucher.minOrderValue) : 'Không' }}</td>
              <td>
                <span class="usage-count">
                  {{ voucher.usedCount }}{{ voucher.usageLimit ? `/${voucher.usageLimit}` : '' }}
                </span>
              </td>
              <td>
                <div class="date-range">
                  <span>{{ formatDate(voucher.startDate) }}</span>
                  <span class="date-separator">-</span>
                  <span>{{ formatDate(voucher.endDate) }}</span>
                </div>
              </td>
              <td>
                <span class="visibility-badge" :class="voucher.isPublic ? 'visibility-public' : 'visibility-private'">
                  {{ voucher.isPublic ? 'Công khai' : 'Riêng tư' }}
                </span>
              </td>
              <td>
                <span class="status-badge" :class="getStatusClass(voucher)">
                  {{ getStatusText(voucher) }}
                </span>
              </td>
              <td v-if="isAdmin">
                <div class="action-btns">
                  <button class="btn-icon" @click="openModal(voucher)" title="Sửa">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button
                    class="btn-icon"
                    :class="{ 'btn-icon-active': voucher.isPublic }"
                    @click="toggleVoucherPublic(voucher)"
                    :title="voucher.isPublic ? 'Ẩn khỏi công khai' : 'Hiển thị công khai'"
                  >
                    <svg v-if="voucher.isPublic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="2" y1="12" x2="22" y2="12"/>
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                    </svg>
                    <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </button>
                  <button
                    class="btn-icon"
                    @click="toggleVoucherStatus(voucher)"
                    :title="voucher.isActive ? 'Tắt' : 'Bật'"
                  >
                    <svg v-if="voucher.isActive" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  </button>
                  <button
                    class="btn-icon btn-icon-danger"
                    @click="confirmDelete(voucher)"
                    title="Xóa"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3,6 5,6 21,6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      <line x1="10" y1="11" x2="10" y2="17"/>
                      <line x1="14" y1="11" x2="14" y2="17"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <p class="showing-text">
          Hiển thị {{ vouchers.length }} / {{ pagination.total }} mã giảm giá
        </p>
        <Pagination
          v-if="pagination.totalPages > 1"
          :current-page="pagination.page"
          :total-pages="pagination.totalPages"
          @update:current-page="changePage"
        />
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <Modal v-model="showModal" :title="isEditing ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá'" size="md" :close-on-overlay="false">
      <form @submit.prevent="saveVoucher" class="voucher-form">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Mã giảm giá <span class="required">*</span></label>
            <input
              v-model="form.code"
              type="text"
              class="form-input"
              placeholder="SALE2024"
              :disabled="isEditing"
              @input="form.code = form.code.toUpperCase()"
            />
            <span v-if="isEditing" class="form-hint">Mã không thể thay đổi</span>
          </div>

          <div class="form-group">
            <label class="form-label">Loại giảm giá <span class="required">*</span></label>
            <select v-model="form.type" class="form-select">
              <option value="percent">Giảm theo %</option>
              <option value="fixed">Giảm cố định (VNĐ)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Mô tả</label>
          <input
            v-model="form.description"
            type="text"
            class="form-input"
            placeholder="Mô tả mã giảm giá"
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">
              Giá trị giảm <span class="required">*</span>
            </label>
            <div class="input-group">
              <input
                v-model.number="form.value"
                type="number"
                class="form-input"
                min="0"
                :max="form.type === 'percent' ? 100 : undefined"
              />
              <span class="input-suffix">{{ form.type === 'percent' ? '%' : 'VNĐ' }}</span>
            </div>
          </div>

          <div v-if="form.type === 'percent'" class="form-group">
            <label class="form-label">Giảm tối đa</label>
            <div class="input-group">
              <input
                v-model.number="form.maxDiscount"
                type="number"
                class="form-input"
                min="0"
                placeholder="0 = Không giới hạn"
              />
              <span class="input-suffix">VNĐ</span>
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Đơn hàng tối thiểu</label>
            <div class="input-group">
              <input
                v-model.number="form.minOrderValue"
                type="number"
                class="form-input"
                min="0"
                placeholder="0 = Không giới hạn"
              />
              <span class="input-suffix">VNĐ</span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Giới hạn sử dụng</label>
            <input
              v-model.number="form.usageLimit"
              type="number"
              class="form-input"
              min="0"
              placeholder="0 = Không giới hạn"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Ngày bắt đầu <span class="required">*</span></label>
            <input
              v-model="form.startDate"
              type="date"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Ngày kết thúc <span class="required">*</span></label>
            <input
              v-model="form.endDate"
              type="date"
              class="form-input"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-check">
              <input v-model="form.isActive" type="checkbox" class="form-check-input" />
              <span class="form-check-label">Kích hoạt mã giảm giá</span>
            </label>
          </div>

          <div class="form-group">
            <label class="form-check">
              <input v-model="form.isPublic" type="checkbox" class="form-check-input" />
              <span class="form-check-label">Hiển thị công khai</span>
            </label>
            <span class="form-hint">Hiển thị trên trang chủ và checkout</span>
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-primary"
          @click="saveVoucher"
          :disabled="saving"
        >
          {{ saving ? 'Đang lưu...' : (isEditing ? 'Cập nhật' : 'Thêm mới') }}
        </button>
      </template>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal v-model="showDeleteModal" title="Xác nhận xóa" size="sm">
      <p>Bạn có chắc muốn xóa mã giảm giá <strong>{{ voucherToDelete?.code }}</strong>?</p>
      <p class="text-muted text-sm">Hành động này không thể hoàn tác.</p>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showDeleteModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-danger"
          @click="deleteVoucher"
          :disabled="deleting"
        >
          {{ deleting ? 'Đang xóa...' : 'Xóa' }}
        </button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang VoucherManagement
 * - CRUD mã giảm giá (theo % hoặc cố định)
 * - Thiết lập điều kiện: đơn tối thiểu, giới hạn sử dụng
 * - Toggle trạng thái và hiển thị công khai
 */
import { ref, computed, onMounted } from 'vue'
import { voucherAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'
import Modal from '@/components/common/Modal.vue'
import Loading from '@/components/common/Loading.vue'
import Pagination from '@/components/common/Pagination.vue'

const toastStore = useToastStore()
const authStore = useAuthStore()

const isAdmin = computed(() => authStore.isAdmin)

const vouchers = ref([])
const loading = ref(true)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const deleting = ref(false)
const voucherToDelete = ref(null)

const filters = ref({
  search: '',
  type: '',
  status: ''
})

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const defaultForm = {
  code: '',
  description: '',
  type: 'percent',
  value: 10,
  maxDiscount: 0,
  minOrderValue: 0,
  usageLimit: 0,
  startDate: new Date().toISOString().split('T')[0],
  endDate: '',
  isActive: true,
  isPublic: false
}

const form = ref({ ...defaultForm })

let debounceTimer = null

const hasFilters = computed(() => {
  return filters.value.search || filters.value.type || filters.value.status
})

const fetchVouchers = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      limit: pagination.value.limit,
      ...filters.value
    }

    // Remove empty values
    Object.keys(params).forEach(key => {
      if (params[key] === '') delete params[key]
    })

    const response = await voucherAPI.getAll(params)
    vouchers.value = response.data || response.vouchers || []
    if (response.pagination) {
      pagination.value = { ...pagination.value, ...response.pagination }
    }
  } catch (error) {
    console.error('Error fetching vouchers:', error)
  } finally {
    loading.value = false
  }
}

const debouncedFetch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    pagination.value.page = 1
    fetchVouchers()
  }, 500)
}

const changePage = (page) => {
  pagination.value.page = page
  fetchVouchers()
}

const clearFilters = () => {
  filters.value = {
    search: '',
    type: '',
    status: ''
  }
  pagination.value.page = 1
  fetchVouchers()
}

const openModal = (voucher = null) => {
  if (voucher) {
    isEditing.value = true
    form.value = {
      _id: voucher._id,
      code: voucher.code,
      description: voucher.description || '',
      type: voucher.type,
      value: voucher.value,
      maxDiscount: voucher.maxDiscount || 0,
      minOrderValue: voucher.minOrderValue || 0,
      usageLimit: voucher.usageLimit || 0,
      startDate: new Date(voucher.startDate).toISOString().split('T')[0],
      endDate: new Date(voucher.endDate).toISOString().split('T')[0],
      isActive: voucher.isActive,
      isPublic: voucher.isPublic || false
    }
  } else {
    isEditing.value = false
    form.value = { ...defaultForm }
    // Set default end date to 30 days from now
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + 30)
    form.value.endDate = endDate.toISOString().split('T')[0]
  }
  showModal.value = true
}

const validateForm = () => {
  if (!form.value.code.trim()) {
    toastStore.error('Vui lòng nhập mã giảm giá')
    return false
  }

  if (form.value.code.length < 4) {
    toastStore.error('Mã giảm giá tối thiểu 4 ký tự')
    return false
  }

  if (!form.value.value || form.value.value <= 0) {
    toastStore.error('Vui lòng nhập giá trị giảm')
    return false
  }

  if (form.value.type === 'percent' && form.value.value > 100) {
    toastStore.error('Giá trị giảm không được vượt quá 100%')
    return false
  }

  if (!form.value.startDate || !form.value.endDate) {
    toastStore.error('Vui lòng chọn thời hạn')
    return false
  }

  if (new Date(form.value.endDate) < new Date(form.value.startDate)) {
    toastStore.error('Ngày kết thúc phải sau ngày bắt đầu')
    return false
  }

  return true
}

const saveVoucher = async () => {
  if (!validateForm()) return

  saving.value = true
  try {
    const data = {
      code: form.value.code.trim().toUpperCase(),
      description: form.value.description.trim(),
      type: form.value.type,
      value: form.value.value,
      minOrderValue: form.value.minOrderValue || 0,
      usageLimit: form.value.usageLimit || null,
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      isActive: form.value.isActive,
      isPublic: form.value.isPublic
    }

    if (form.value.type === 'percent' && form.value.maxDiscount > 0) {
      data.maxDiscount = form.value.maxDiscount
    }

    if (isEditing.value) {
      await voucherAPI.update(form.value._id, data)
      toastStore.success('Cập nhật mã giảm giá thành công')
    } else {
      await voucherAPI.create(data)
      toastStore.success('Thêm mã giảm giá thành công')
    }

    showModal.value = false
    fetchVouchers()
  } catch (error) {
    console.error('Error saving voucher:', error)
  } finally {
    saving.value = false
  }
}

const toggleVoucherStatus = async (voucher) => {
  try {
    await voucherAPI.update(voucher._id, { isActive: !voucher.isActive })
    toastStore.success(`Đã ${voucher.isActive ? 'tắt' : 'bật'} mã giảm giá`)
    fetchVouchers()
  } catch (error) {
    console.error('Error toggling voucher status:', error)
  }
}

const toggleVoucherPublic = async (voucher) => {
  try {
    await voucherAPI.update(voucher._id, { isPublic: !voucher.isPublic })
    toastStore.success(`Đã ${voucher.isPublic ? 'ẩn' : 'hiển thị công khai'} mã giảm giá`)
    fetchVouchers()
  } catch (error) {
    console.error('Error toggling voucher public:', error)
  }
}

const confirmDelete = (voucher) => {
  voucherToDelete.value = voucher
  showDeleteModal.value = true
}

const deleteVoucher = async () => {
  deleting.value = true
  try {
    await voucherAPI.delete(voucherToDelete.value._id)
    toastStore.success('Xóa mã giảm giá thành công')
    showDeleteModal.value = false
    fetchVouchers()
  } catch (error) {
    console.error('Error deleting voucher:', error)
  } finally {
    deleting.value = false
  }
}

const getTypeText = (type) => {
  const typeMap = {
    percent: 'Phần trăm',
    fixed: 'Cố định'
  }
  return typeMap[type] || type
}

const getStatusText = (voucher) => {
  const now = new Date()
  const endDate = new Date(voucher.endDate)
  const startDate = new Date(voucher.startDate)

  if (!voucher.isActive) return 'Đã tắt'
  if (now > endDate) return 'Hết hạn'
  if (now < startDate) return 'Chưa áp dụng'
  if (voucher.usageLimit && voucher.usedCount >= voucher.usageLimit) return 'Hết lượt'
  return 'Đang hoạt động'
}

const getStatusClass = (voucher) => {
  const status = getStatusText(voucher)
  const classMap = {
    'Đang hoạt động': 'status-active',
    'Đã tắt': 'status-inactive',
    'Hết hạn': 'status-expired',
    'Chưa áp dụng': 'status-pending',
    'Hết lượt': 'status-expired'
  }
  return classMap[status] || 'status-inactive'
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN')
}

onMounted(() => {
  fetchVouchers()
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-6);
}

.page-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  margin: 0;
}

.card {
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.filters-card {
  padding: var(--space-4);
  margin-bottom: var(--space-4);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}

.filter-group {
  min-width: 150px;
}

.search-group {
  flex: 1;
  max-width: 250px;
}

.form-input,
.form-select {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: var(--primary-500);
}

.form-input:disabled {
  background-color: var(--bg-secondary);
  cursor: not-allowed;
}

.table-container {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  border-bottom: 1px solid var(--border-light);
}

.table th {
  background-color: var(--bg-secondary);
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  white-space: nowrap;
}

.table td {
  vertical-align: middle;
  font-size: var(--text-sm);
}

.voucher-code {
  font-family: monospace;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  padding: var(--space-1) var(--space-2);
  background-color: var(--primary-50);
  color: var(--primary-700);
  border-radius: var(--radius-sm);
}

.voucher-desc {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 150px;
  color: var(--text-secondary);
}

.type-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.type-percent {
  background-color: var(--info-50);
  color: var(--info-700);
}

.type-fixed {
  background-color: var(--warning-50);
  color: var(--warning-700);
}

.voucher-value {
  font-weight: var(--font-semibold);
  color: var(--success-600);
}

.max-discount {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.usage-count {
  font-weight: var(--font-medium);
}

.date-range {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  font-size: var(--text-xs);
}

.date-separator {
  display: none;
}

.status-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  white-space: nowrap;
}

.status-active {
  background-color: var(--success-50);
  color: var(--success-700);
}

.status-inactive {
  background-color: var(--gray-100);
  color: var(--gray-600);
}

.status-expired {
  background-color: var(--error-50);
  color: var(--error-700);
}

.status-pending {
  background-color: var(--warning-50);
  color: var(--warning-700);
}

.visibility-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  white-space: nowrap;
}

.visibility-public {
  background-color: var(--primary-50);
  color: var(--primary-700);
}

.visibility-private {
  background-color: var(--gray-100);
  color: var(--gray-600);
}

.action-btns {
  display: flex;
  gap: var(--space-2);
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  background-color: var(--bg-secondary);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}

.btn-icon:hover {
  background-color: var(--primary-50);
  color: var(--primary-600);
}

.btn-icon-active {
  background-color: var(--primary-100);
  color: var(--primary-600);
}

.btn-icon-danger:hover {
  background-color: var(--error-50);
  color: var(--error-600);
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-top: 1px solid var(--border-light);
}

.showing-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0;
}

/* Form Styles */
.voucher-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.form-label {
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
}

.required {
  color: var(--error-500);
}

.form-hint {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.input-group {
  display: flex;
  align-items: stretch;
}

.input-group .form-input {
  border-radius: var(--radius-md) 0 0 var(--radius-md);
  border-right: none;
}

.input-suffix {
  display: flex;
  align-items: center;
  padding: 0 var(--space-3);
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-medium);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.form-check {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
}

.form-check-input {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.form-check-label {
  font-size: var(--text-sm);
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-weight: var(--font-medium);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.btn-primary {
  background-color: var(--primary-600);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-700);
}

.btn-secondary {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.btn-secondary:hover {
  background-color: var(--gray-200);
}

.btn-danger {
  background-color: var(--error-600);
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: var(--error-700);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.text-center {
  text-align: center;
}

.text-muted {
  color: var(--text-tertiary);
}

.text-sm {
  font-size: var(--text-sm);
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-group,
  .search-group {
    max-width: none;
  }
}
</style>
