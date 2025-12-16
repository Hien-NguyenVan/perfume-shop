<!--
  UserManagement.vue - Trang quản lý người dùng
  Xem, sửa thông tin, thay đổi role và khóa/mở tài khoản
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Quản lý người dùng</h1>
    </div>

    <!-- Filters -->
    <div class="card filters-card">
      <div class="filters">
        <div class="filter-group search-group">
          <input
            v-model="filters.search"
            type="text"
            class="form-input"
            placeholder="Tìm kiếm tên, email, SĐT..."
            @input="debouncedFetch"
          />
        </div>

        <div class="filter-group">
          <select v-model="filters.role" class="form-select" @change="fetchUsers">
            <option value="">Tất cả vai trò</option>
            <option value="user">Khách hàng</option>
            <option value="staff">Nhân viên</option>
            <option value="admin">Quản trị viên</option>
          </select>
        </div>

        <div class="filter-group">
          <select v-model="filters.isActive" class="form-select" @change="fetchUsers">
            <option value="">Tất cả trạng thái</option>
            <option value="true">Hoạt động</option>
            <option value="false">Bị khóa</option>
          </select>
        </div>

        <button v-if="hasFilters" class="btn btn-secondary" @click="clearFilters">
          Xóa bộ lọc
        </button>
      </div>
    </div>

    <!-- User List -->
    <div class="card">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Người dùng</th>
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Vai trò</th>
              <th>Đơn hàng</th>
              <th>Trạng thái</th>
              <th>Ngày đăng ký</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="text-center">
                <Loading />
              </td>
            </tr>
            <tr v-else-if="users.length === 0">
              <td colspan="8" class="text-center text-muted">
                Không tìm thấy người dùng nào
              </td>
            </tr>
            <tr v-for="user in users" :key="user._id">
              <td>
                <div class="user-info">
                  <div class="user-avatar">
                    {{ getInitials(user.name) }}
                  </div>
                  <span class="user-name">{{ user.name }}</span>
                </div>
              </td>
              <td>
                <span class="user-email">{{ user.email }}</span>
              </td>
              <td>{{ user.phone || '-' }}</td>
              <td>
                <span class="role-badge" :class="`role-${user.role}`">
                  {{ getRoleText(user.role) }}
                </span>
              </td>
              <td>
                <span class="order-count">{{ user.orderCount || 0 }}</span>
              </td>
              <td>
                <span class="status-badge" :class="user.isActive !== false ? 'status-active' : 'status-inactive'">
                  {{ user.isActive !== false ? 'Hoạt động' : 'Bị khóa' }}
                </span>
              </td>
              <td>{{ formatDate(user.createdAt) }}</td>
              <td>
                <div class="action-btns">
                  <button class="btn-icon" @click="viewUser(user)" title="Xem chi tiết">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  </button>
                  <button class="btn-icon" @click="openEditModal(user)" title="Sửa">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button
                    v-if="user.role !== 'admin'"
                    class="btn-icon btn-icon-danger"
                    @click="toggleUserStatus(user)"
                    :title="user.isActive !== false ? 'Khóa tài khoản' : 'Mở khóa tài khoản'"
                  >
                    <svg v-if="user.isActive !== false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 9.9-1"/>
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
          Hiển thị {{ users.length }} / {{ pagination.total }} người dùng
        </p>
        <Pagination
          v-if="pagination.totalPages > 1"
          :current-page="pagination.page"
          :total-pages="pagination.totalPages"
          @update:current-page="changePage"
        />
      </div>
    </div>

    <!-- User Detail Modal -->
    <Modal v-model="showDetailModal" title="Thông tin người dùng" size="md">
      <div v-if="selectedUser" class="user-detail">
        <div class="detail-header">
          <div class="detail-avatar">
            {{ getInitials(selectedUser.name) }}
          </div>
          <div class="detail-info">
            <h3>{{ selectedUser.name }}</h3>
            <span class="role-badge" :class="`role-${selectedUser.role}`">
              {{ getRoleText(selectedUser.role) }}
            </span>
          </div>
        </div>

        <div class="detail-body">
          <div class="info-group">
            <label>Email</label>
            <p>{{ selectedUser.email }}</p>
          </div>
          <div class="info-group">
            <label>Số điện thoại</label>
            <p>{{ selectedUser.phone || 'Chưa cập nhật' }}</p>
          </div>
          <div class="info-group">
            <label>Địa chỉ</label>
            <p>{{ formatAddress(selectedUser.address) || 'Chưa cập nhật' }}</p>
          </div>
          <div class="info-group">
            <label>Trạng thái</label>
            <p>
              <span class="status-badge" :class="selectedUser.isActive !== false ? 'status-active' : 'status-inactive'">
                {{ selectedUser.isActive !== false ? 'Hoạt động' : 'Bị khóa' }}
              </span>
            </p>
          </div>
          <div class="info-group">
            <label>Ngày đăng ký</label>
            <p>{{ formatDateTime(selectedUser.createdAt) }}</p>
          </div>
          <div class="info-group">
            <label>Cập nhật lần cuối</label>
            <p>{{ formatDateTime(selectedUser.updatedAt) }}</p>
          </div>
        </div>

        <div v-if="selectedUser.orderCount > 0" class="detail-stats">
          <div class="stat-item">
            <span class="stat-value">{{ selectedUser.orderCount }}</span>
            <span class="stat-label">Đơn hàng</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ formatPrice(selectedUser.totalSpent || 0) }}</span>
            <span class="stat-label">Tổng chi tiêu</span>
          </div>
        </div>
      </div>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showDetailModal = false">Đóng</button>
        <button type="button" class="btn btn-primary" @click="openEditModal(selectedUser); showDetailModal = false">
          Chỉnh sửa
        </button>
      </template>
    </Modal>

    <!-- Edit User Modal -->
    <Modal v-model="showEditModal" title="Chỉnh sửa người dùng" size="md">
      <form v-if="userToEdit" @submit.prevent="updateUser" class="user-form">
        <div class="form-group">
          <label class="form-label">Họ tên <span class="required">*</span></label>
          <input
            v-model="form.name"
            type="text"
            class="form-input"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input
            :value="userToEdit.email"
            type="email"
            class="form-input"
            disabled
          />
          <span class="form-hint">Email không thể thay đổi</span>
        </div>

        <div class="form-group">
          <label class="form-label">Số điện thoại</label>
          <input
            v-model="form.phone"
            type="tel"
            class="form-input"
            placeholder="0123456789"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Vai trò</label>
          <select v-model="form.role" class="form-select" :disabled="userToEdit.role === 'admin'">
            <option value="user">Khách hàng</option>
            <option value="staff">Nhân viên</option>
            <option value="admin">Quản trị viên</option>
          </select>
          <span v-if="userToEdit.role === 'admin'" class="form-hint">
            Không thể thay đổi vai trò của admin
          </span>
        </div>

        <div class="form-group">
          <label class="form-check">
            <input
              v-model="form.isActive"
              type="checkbox"
              class="form-check-input"
              :disabled="userToEdit.role === 'admin'"
            />
            <span class="form-check-label">Tài khoản hoạt động</span>
          </label>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showEditModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-primary"
          @click="updateUser"
          :disabled="saving"
        >
          {{ saving ? 'Đang lưu...' : 'Lưu thay đổi' }}
        </button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang UserManagement
 * - Fetch và filter người dùng theo role, trạng thái
 * - Xem chi tiết và chỉnh sửa thông tin người dùng
 * - Khóa/mở tài khoản
 */
import { ref, computed, onMounted } from 'vue'
import { userAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import Modal from '@/components/common/Modal.vue'
import Loading from '@/components/common/Loading.vue'
import Pagination from '@/components/common/Pagination.vue'

const toastStore = useToastStore()

const users = ref([])
const loading = ref(true)
const showDetailModal = ref(false)
const showEditModal = ref(false)
const selectedUser = ref(null)
const userToEdit = ref(null)
const saving = ref(false)

const filters = ref({
  search: '',
  role: '',
  isActive: ''
})

const form = ref({
  name: '',
  phone: '',
  role: 'user',
  isActive: true
})

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

let debounceTimer = null

const hasFilters = computed(() => {
  return filters.value.search || filters.value.role || filters.value.isActive
})

const fetchUsers = async () => {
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

    const response = await userAPI.getAll(params)
    users.value = response.data || response.users || []
    if (response.pagination) {
      pagination.value = { ...pagination.value, ...response.pagination }
    }
  } catch (error) {
    console.error('Error fetching users:', error)
  } finally {
    loading.value = false
  }
}

const debouncedFetch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    pagination.value.page = 1
    fetchUsers()
  }, 500)
}

const changePage = (page) => {
  pagination.value.page = page
  fetchUsers()
}

const clearFilters = () => {
  filters.value = {
    search: '',
    role: '',
    isActive: ''
  }
  pagination.value.page = 1
  fetchUsers()
}

const viewUser = (user) => {
  selectedUser.value = user
  showDetailModal.value = true
}

const openEditModal = (user) => {
  userToEdit.value = user
  form.value = {
    name: user.name,
    phone: user.phone || '',
    role: user.role,
    isActive: user.isActive !== false
  }
  showEditModal.value = true
}

const updateUser = async () => {
  if (!form.value.name.trim()) {
    toastStore.error('Vui lòng nhập họ tên')
    return
  }

  saving.value = true
  try {
    const data = {
      name: form.value.name.trim(),
      phone: form.value.phone.trim(),
      isActive: form.value.isActive
    }

    // Only update role if user is not admin
    if (userToEdit.value.role !== 'admin') {
      data.role = form.value.role
    }

    await userAPI.update(userToEdit.value._id, data)
    toastStore.success('Cập nhật người dùng thành công')
    showEditModal.value = false
    fetchUsers()
  } catch (error) {
    console.error('Error updating user:', error)
  } finally {
    saving.value = false
  }
}

const toggleUserStatus = async (user) => {
  const newStatus = user.isActive === false ? true : false
  const action = newStatus ? 'mở khóa' : 'khóa'

  if (!confirm(`Bạn có chắc muốn ${action} tài khoản của ${user.name}?`)) {
    return
  }

  try {
    await userAPI.update(user._id, { isActive: newStatus })
    toastStore.success(`Đã ${action} tài khoản thành công`)
    fetchUsers()
  } catch (error) {
    console.error('Error toggling user status:', error)
  }
}

const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
}

const getRoleText = (role) => {
  const roleMap = {
    user: 'Khách hàng',
    staff: 'Nhân viên',
    admin: 'Quản trị viên'
  }
  return roleMap[role] || role
}

const formatAddress = (address) => {
  if (!address) return null
  const parts = [address.address, address.ward, address.district, address.city].filter(Boolean)
  return parts.join(', ')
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

const formatDateTime = (date) => {
  return new Date(date).toLocaleString('vi-VN')
}

onMounted(() => {
  fetchUsers()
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
  max-width: 300px;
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

.form-input:disabled,
.form-select:disabled {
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
  padding: var(--space-4);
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
}

.user-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--primary-100);
  color: var(--primary-600);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  flex-shrink: 0;
}

.user-name {
  font-weight: var(--font-medium);
}

.user-email {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.role-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.role-user {
  background-color: var(--gray-100);
  color: var(--gray-700);
}

.role-staff {
  background-color: var(--info-50);
  color: var(--info-700);
}

.role-admin {
  background-color: var(--primary-50);
  color: var(--primary-700);
}

.order-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 24px;
  padding: 0 var(--space-2);
  background-color: var(--bg-secondary);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.status-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.status-active {
  background-color: var(--success-50);
  color: var(--success-700);
}

.status-inactive {
  background-color: var(--error-50);
  color: var(--error-700);
}

.action-btns {
  display: flex;
  gap: var(--space-2);
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background-color: var(--bg-secondary);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}

.btn-icon:hover {
  background-color: var(--primary-50);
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

/* User Detail Modal */
.user-detail {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.detail-header {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.detail-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--primary-100);
  color: var(--primary-600);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-bold);
  font-size: var(--text-xl);
}

.detail-info h3 {
  margin: 0 0 var(--space-2) 0;
  font-size: var(--text-lg);
}

.detail-body {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

.info-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.info-group label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-group p {
  margin: 0;
  font-size: var(--text-sm);
}

.detail-stats {
  display: flex;
  gap: var(--space-6);
  padding: var(--space-4);
  background-color: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--primary-600);
}

.stat-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Form Styles */
.user-form {
  display: flex;
  flex-direction: column;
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

.form-check-input:disabled {
  cursor: not-allowed;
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

@media (max-width: 768px) {
  .detail-body {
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
