<!--
  CategoryManagement.vue - Trang quản lý danh mục sản phẩm
  CRUD danh mục với hình ảnh và trạng thái hoạt động
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Quản lý danh mục</h1>
      <button class="btn btn-primary" @click="openModal()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Thêm danh mục
      </button>
    </div>

    <!-- Category List -->
    <div class="card">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Danh mục</th>
              <th>Slug</th>
              <th>Mô tả</th>
              <th>Số sản phẩm</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="text-center">
                <Loading />
              </td>
            </tr>
            <tr v-else-if="categories.length === 0">
              <td colspan="7" class="text-center text-muted">
                Chưa có danh mục nào
              </td>
            </tr>
            <tr v-for="category in categories" :key="category._id">
              <td>
                <div class="category-info">
                  <div class="category-image" v-if="category.image">
                    <img :src="category.image" :alt="category.name" />
                  </div>
                  <div class="category-placeholder" v-else>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 7h-4l-2-3H6L4 7H0"/>
                      <rect x="2" y="7" width="20" height="14" rx="2"/>
                    </svg>
                  </div>
                  <span class="category-name">{{ category.name }}</span>
                </div>
              </td>
              <td>
                <code class="slug">{{ category.slug }}</code>
              </td>
              <td>
                <span class="description" :title="category.description">
                  {{ category.description || '-' }}
                </span>
              </td>
              <td>
                <span class="product-count">{{ category.productCount || 0 }}</span>
              </td>
              <td>
                <span class="status-badge" :class="category.isActive ? 'status-active' : 'status-inactive'">
                  {{ category.isActive ? 'Hoạt động' : 'Ẩn' }}
                </span>
              </td>
              <td>{{ formatDate(category.createdAt) }}</td>
              <td>
                <div class="action-btns">
                  <button class="btn-icon" @click="openModal(category)" title="Sửa">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button
                    v-if="isAdmin"
                    class="btn-icon btn-icon-danger"
                    @click="confirmDelete(category)"
                    title="Xóa"
                    :disabled="category.productCount > 0"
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
    </div>

    <!-- Add/Edit Modal -->
    <Modal v-model="showModal" :title="isEditing ? 'Sửa danh mục' : 'Thêm danh mục'" size="md" :close-on-overlay="false">
      <form @submit.prevent="saveCategory" class="category-form">
        <div class="form-group">
          <label class="form-label">Tên danh mục <span class="required">*</span></label>
          <input
            v-model="form.name"
            type="text"
            class="form-input"
            placeholder="Nhập tên danh mục"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Mô tả</label>
          <textarea
            v-model="form.description"
            class="form-input"
            rows="3"
            placeholder="Nhập mô tả danh mục"
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Hình ảnh</label>
          <input
            type="file"
            @change="handleImageUpload"
            accept="image/*"
            class="form-input"
          />
          <div v-if="imagePreview || form.existingImage" class="image-preview">
            <img :src="imagePreview || form.existingImage" alt="Preview" />
            <button type="button" class="remove-image" @click="removeImage">×</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-check">
            <input v-model="form.isActive" type="checkbox" class="form-check-input" />
            <span class="form-check-label">Kích hoạt danh mục</span>
          </label>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-primary"
          @click="saveCategory"
          :disabled="saving"
        >
          {{ saving ? 'Đang lưu...' : (isEditing ? 'Cập nhật' : 'Thêm mới') }}
        </button>
      </template>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal v-model="showDeleteModal" title="Xác nhận xóa" size="sm">
      <p>Bạn có chắc muốn xóa danh mục <strong>{{ categoryToDelete?.name }}</strong>?</p>
      <p class="text-muted text-sm">Hành động này không thể hoàn tác.</p>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showDeleteModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-danger"
          @click="deleteCategory"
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
 * Script Setup cho trang CategoryManagement
 * - CRUD danh mục với upload hình ảnh
 * - Hiển thị số sản phẩm trong mỗi danh mục
 * - Toggle trạng thái hoạt động/ẩn
 */
import { ref, computed, onMounted } from 'vue'
import { categoryAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'
import Modal from '@/components/common/Modal.vue'
import Loading from '@/components/common/Loading.vue'

const toastStore = useToastStore()
const authStore = useAuthStore()

const isAdmin = computed(() => authStore.isAdmin)

const categories = ref([])
const loading = ref(true)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const deleting = ref(false)
const categoryToDelete = ref(null)

const defaultForm = {
  name: '',
  description: '',
  existingImage: '',
  isActive: true
}

const form = ref({ ...defaultForm })
const imageFile = ref(null)
const imagePreview = ref('')

const fetchCategories = async () => {
  loading.value = true
  try {
    const response = await categoryAPI.getAll({ includeInactive: true })
    categories.value = response.data || response
  } catch (error) {
    console.error('Error fetching categories:', error)
  } finally {
    loading.value = false
  }
}

const openModal = (category = null) => {
  imageFile.value = null
  imagePreview.value = ''

  if (category) {
    isEditing.value = true
    form.value = {
      _id: category._id,
      name: category.name,
      description: category.description || '',
      existingImage: category.image || '',
      isActive: category.isActive
    }
  } else {
    isEditing.value = false
    form.value = { ...defaultForm }
  }
  showModal.value = true
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    imageFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeImage = () => {
  imageFile.value = null
  imagePreview.value = ''
  form.value.existingImage = ''
}

const saveCategory = async () => {
  if (!form.value.name.trim()) {
    toastStore.error('Vui lòng nhập tên danh mục')
    return
  }

  saving.value = true
  try {
    const formData = new FormData()
    formData.append('name', form.value.name.trim())
    formData.append('description', form.value.description.trim())
    formData.append('isActive', form.value.isActive)

    // Thêm ảnh mới nếu có
    if (imageFile.value) {
      formData.append('image', imageFile.value)
    }
    // Giữ ảnh cũ nếu không upload ảnh mới
    if (form.value.existingImage && !imageFile.value) {
      formData.append('existingImage', form.value.existingImage)
    }

    if (isEditing.value) {
      await categoryAPI.update(form.value._id, formData)
      toastStore.success('Cập nhật danh mục thành công')
    } else {
      await categoryAPI.create(formData)
      toastStore.success('Thêm danh mục thành công')
    }

    showModal.value = false
    fetchCategories()
  } catch (error) {
    console.error('Error saving category:', error)
  } finally {
    saving.value = false
  }
}

const confirmDelete = (category) => {
  if (category.productCount > 0) {
    toastStore.error('Không thể xóa danh mục đang có sản phẩm')
    return
  }
  categoryToDelete.value = category
  showDeleteModal.value = true
}

const deleteCategory = async () => {
  deleting.value = true
  try {
    await categoryAPI.delete(categoryToDelete.value._id)
    toastStore.success('Xóa danh mục thành công')
    showDeleteModal.value = false
    fetchCategories()
  } catch (error) {
    console.error('Error deleting category:', error)
  } finally {
    deleting.value = false
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('vi-VN')
}

onMounted(() => {
  fetchCategories()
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

.category-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.category-image,
.category-placeholder {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  overflow: hidden;
  flex-shrink: 0;
}

.category-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.category-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-secondary);
  color: var(--text-tertiary);
}

.category-name {
  font-weight: var(--font-medium);
}

.slug {
  font-size: var(--text-sm);
  background-color: var(--bg-secondary);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
}

.description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 200px;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.product-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 24px;
  padding: 0 var(--space-2);
  background-color: var(--primary-50);
  color: var(--primary-700);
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
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background-color: var(--bg-secondary);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}

.btn-icon:hover:not(:disabled) {
  background-color: var(--primary-50);
  color: var(--primary-600);
}

.btn-icon-danger:hover:not(:disabled) {
  background-color: var(--error-50);
  color: var(--error-600);
}

.btn-icon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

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
  background-color: #dc2626;
  color: white;
  border: none;
}

.btn-danger:hover:not(:disabled) {
  background-color: #b91c1c;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Form Styles */
.category-form {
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

.form-input {
  padding: var(--space-3);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  transition: border-color var(--transition-fast);
}

.form-input:focus {
  outline: none;
  border-color: var(--primary-500);
}

textarea.form-input {
  resize: vertical;
  min-height: 80px;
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

.image-preview {
  margin-top: var(--space-2);
  width: 120px;
  height: 80px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-light);
  position: relative;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: var(--error-600);
  color: white;
  border: none;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-image:hover {
  background-color: var(--error-700);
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
</style>
