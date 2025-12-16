<!--
  ProductManagement.vue - Trang quản lý sản phẩm
  CRUD sản phẩm với filter theo danh mục, tồn kho, trạng thái
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Quản lý sản phẩm</h1>
      <button @click="openCreateModal" class="btn btn-primary">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Thêm sản phẩm
      </button>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <div class="search-box">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          v-model="searchQuery"
          @input="debouncedSearch"
          placeholder="Tìm kiếm sản phẩm..."
          class="form-input"
        />
      </div>

      <select v-model="filterCategory" @change="fetchProducts" class="form-select">
        <option value="">Tất cả danh mục</option>
        <option v-for="cat in categories" :key="cat._id" :value="cat._id">
          {{ cat.name }}
        </option>
      </select>

      <select v-model="filterStock" @change="fetchProducts" class="form-select">
        <option value="">Tất cả tồn kho</option>
        <option value="in_stock">Còn hàng</option>
        <option value="low_stock">Sắp hết</option>
        <option value="out_of_stock">Hết hàng</option>
      </select>

      <select v-model="filterStatus" @change="fetchProducts" class="form-select">
        <option value="">Tất cả trạng thái</option>
        <option value="active">Đang hiển thị</option>
        <option value="inactive">Đang ẩn</option>
      </select>
    </div>

    <!-- Products Table -->
    <div class="card">
      <Loading v-if="loading" />
      <div v-else class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in products" :key="product._id">
              <td>
                <div class="product-cell">
                  <img :src="product.images?.[0] || '/placeholder.jpg'" :alt="product.name" />
                  <div class="product-info">
                    <span class="product-name">{{ product.name }}</span>
                    <span class="product-brand">{{ product.brand }}</span>
                  </div>
                </div>
              </td>
              <td>{{ product.category?.name || '-' }}</td>
              <td>
                <div class="price-cell">
                  <span v-if="product.salePrice && product.salePrice < product.price" class="sale-price">
                    {{ formatPrice(product.salePrice) }}
                  </span>
                  <span :class="{ 'original-price': product.salePrice && product.salePrice < product.price }">
                    {{ formatPrice(product.price) }}
                  </span>
                </div>
              </td>
              <td>
                <span :class="['stock-badge', getStockClass(product.stock)]">
                  {{ product.stock }}
                </span>
              </td>
              <td>
                <span :class="['status-badge', product.isActive ? 'active' : 'inactive']">
                  {{ product.isActive !== false ? 'Hiển thị' : 'Ẩn' }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <button
                    @click="toggleProductStatus(product)"
                    :class="['btn-icon', product.isActive !== false ? 'active' : 'inactive']"
                    :title="product.isActive !== false ? 'Ẩn sản phẩm' : 'Hiển thị sản phẩm'"
                  >
                    <svg v-if="product.isActive !== false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  </button>
                  <button @click="editProduct(product)" class="btn-icon" title="Sửa">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button v-if="isAdmin" @click="deleteProduct(product)" class="btn-icon delete" title="Xóa">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="products.length === 0">
              <td colspan="6" class="empty-text">Không có sản phẩm nào</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Pagination
        v-if="totalPages > 1"
        :current-page="currentPage"
        :total-pages="totalPages"
        @update:currentPage="changePage"
      />
    </div>

    <!-- Product Modal -->
    <Modal v-model="showModal" :title="isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'" size="lg" :close-on-overlay="false" :show-close="false">
      <form @submit.prevent="saveProduct" class="product-form">
        <div class="form-grid">
          <div class="form-group full-width">
            <label class="form-label">Tên sản phẩm *</label>
            <input type="text" v-model="form.name" class="form-input" required />
          </div>

          <div class="form-group">
            <label class="form-label">Thương hiệu *</label>
            <input type="text" v-model="form.brand" class="form-input" required />
          </div>

          <div class="form-group">
            <label class="form-label">Danh mục *</label>
            <select v-model="form.category" class="form-select" required>
              <option value="">Chọn danh mục</option>
              <option v-for="cat in categories" :key="cat._id" :value="cat._id">
                {{ cat.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Giá gốc *</label>
            <input type="number" v-model.number="form.price" class="form-input" required min="0" />
          </div>

          <div class="form-group">
            <label class="form-label">Giá khuyến mãi</label>
            <input type="number" v-model.number="form.salePrice" class="form-input" min="0" />
          </div>

          <div class="form-group">
            <label class="form-label">Dung tích *</label>
            <input type="text" v-model="form.volume" class="form-input" placeholder="VD: 100ml" required />
          </div>

          <div class="form-group">
            <label class="form-label">Nồng độ</label>
            <select v-model="form.concentration" class="form-select">
              <option value="">Chọn nồng độ</option>
              <option value="Parfum">Parfum</option>
              <option value="EDP">EDP</option>
              <option value="EDT">EDT</option>
              <option value="EDC">EDC</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Xuất xứ</label>
            <input type="text" v-model="form.origin" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">Số lượng tồn kho *</label>
            <input type="number" v-model.number="form.stock" class="form-input" required min="0" />
          </div>

          <div class="form-group full-width">
            <label class="form-label">Mô tả</label>
            <textarea v-model="form.description" class="form-textarea" rows="4"></textarea>
          </div>

          <div class="form-group full-width">
            <label class="form-label">Hình ảnh</label>
            <input type="file" @change="handleImageUpload" multiple accept="image/*" class="form-input" />
            <div v-if="form.images?.length > 0" class="image-previews">
              <div v-for="(img, index) in form.images" :key="index" class="image-preview">
                <img :src="typeof img === 'string' ? img : img.preview" :alt="`Preview ${index}`" />
                <button type="button" @click="removeImage(index)" class="remove-image">×</button>
              </div>
            </div>
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" @click="showModal = false" class="btn btn-outline">Hủy</button>
        <button @click="saveProduct" class="btn btn-primary" :disabled="saving">
          {{ saving ? 'Đang lưu...' : 'Lưu' }}
        </button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang ProductManagement
 * - CRUD sản phẩm với form upload ảnh
 * - Filter theo danh mục, tồn kho, trạng thái
 * - Toggle hiển thị/ẩn sản phẩm
 */
import { ref, computed, onMounted } from 'vue'
import { productAPI, categoryAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'
import Modal from '@/components/common/Modal.vue'
import Loading from '@/components/common/Loading.vue'
import Pagination from '@/components/common/Pagination.vue'

const toastStore = useToastStore()
const authStore = useAuthStore()

const isAdmin = computed(() => authStore.isAdmin)

const loading = ref(false)
const saving = ref(false)
const showModal = ref(false)
const isEditing = ref(false)
const products = ref([])
const categories = ref([])
const currentPage = ref(1)
const totalPages = ref(1)
const searchQuery = ref('')
const filterCategory = ref('')
const filterStock = ref('')
const filterStatus = ref('')

const form = ref({
  name: '',
  brand: '',
  category: '',
  price: 0,
  salePrice: null,
  volume: '',
  concentration: '',
  origin: '',
  stock: 0,
  description: '',
  images: []
})

let debounceTimer = null

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const getStockClass = (stock) => {
  if (stock === 0) return 'out-of-stock'
  if (stock <= 10) return 'low-stock'
  return 'in-stock'
}

const fetchCategories = async () => {
  try {
    // Chỉ lấy danh mục đang hoạt động
    const response = await categoryAPI.getAll()
    categories.value = response.data
  } catch (error) {
    console.error('Error fetching categories:', error)
  }
}

const fetchProducts = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      limit: 10
    }

    // Filter by status
    if (filterStatus.value === 'active') {
      params.active = 'true'
    } else if (filterStatus.value === 'inactive') {
      params.active = 'false'
    } else {
      params.active = 'all' // Show all products including inactive ones for admin
    }

    if (searchQuery.value) {
      params.search = searchQuery.value
    }
    if (filterCategory.value) {
      params.category = filterCategory.value
    }
    if (filterStock.value === 'in_stock') {
      params.minStock = 11
    } else if (filterStock.value === 'low_stock') {
      params.minStock = 1
      params.maxStock = 10
    } else if (filterStock.value === 'out_of_stock') {
      params.maxStock = 0
    }

    const response = await productAPI.getAll(params)
    products.value = response.data
    totalPages.value = response.pagination?.totalPages || 1
  } catch (error) {
    console.error('Error fetching products:', error)
  } finally {
    loading.value = false
  }
}

const debouncedSearch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    currentPage.value = 1
    fetchProducts()
  }, 300)
}

const changePage = (page) => {
  currentPage.value = page
  fetchProducts()
}

const resetForm = () => {
  form.value = {
    name: '',
    brand: '',
    category: '',
    price: 0,
    salePrice: null,
    volume: '',
    concentration: '',
    origin: '',
    stock: 0,
    description: '',
    images: []
  }
}

const openCreateModal = () => {
  resetForm()
  isEditing.value = false
  showModal.value = true
}

const editProduct = (product) => {
  form.value = {
    _id: product._id,
    name: product.name,
    brand: product.brand,
    category: product.category?._id || '',
    price: product.price,
    salePrice: product.salePrice || null,
    volume: product.volume,
    concentration: product.concentration || '',
    origin: product.origin || '',
    stock: product.stock,
    description: product.description || '',
    images: product.images || []
  }
  isEditing.value = true
  showModal.value = true
}

const handleImageUpload = (event) => {
  const files = Array.from(event.target.files)
  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.images.push({
        file,
        preview: e.target.result
      })
    }
    reader.readAsDataURL(file)
  })
}

const removeImage = (index) => {
  form.value.images.splice(index, 1)
}

const saveProduct = async () => {
  saving.value = true
  try {
    const formData = new FormData()
    formData.append('name', form.value.name)
    formData.append('brand', form.value.brand)
    formData.append('category', form.value.category)
    formData.append('price', form.value.price)
    // Gửi salePrice kể cả khi rỗng để có thể xóa giá khuyến mãi
    formData.append('salePrice', form.value.salePrice || '')
    formData.append('volume', form.value.volume)
    if (form.value.concentration) {
      formData.append('concentration', form.value.concentration)
    }
    if (form.value.origin) {
      formData.append('origin', form.value.origin)
    }
    formData.append('stock', form.value.stock)
    if (form.value.description) {
      formData.append('description', form.value.description)
    }

    // Handle images
    const existingImages = form.value.images.filter(img => typeof img === 'string')
    formData.append('existingImages', JSON.stringify(existingImages))

    form.value.images.forEach(img => {
      if (img.file) {
        formData.append('images', img.file)
      }
    })

    if (isEditing.value) {
      await productAPI.update(form.value._id, formData)
      toastStore.success('Cập nhật sản phẩm thành công')
    } else {
      await productAPI.create(formData)
      toastStore.success('Thêm sản phẩm thành công')
    }

    showModal.value = false
    fetchProducts()
  } catch (error) {
    // Error handled by API
  } finally {
    saving.value = false
  }
}

const deleteProduct = async (product) => {
  if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`)) return

  try {
    await productAPI.delete(product._id)
    toastStore.success('Xóa sản phẩm thành công')
    fetchProducts()
  } catch (error) {
    // Error handled by API
  }
}

const toggleProductStatus = async (product) => {
  const newStatus = product.isActive === false ? true : false
  const action = newStatus ? 'hiển thị' : 'ẩn'

  if (!confirm(`Bạn có chắc muốn ${action} sản phẩm "${product.name}"?`)) return

  try {
    await productAPI.update(product._id, { isActive: newStatus })
    product.isActive = newStatus
    toastStore.success(`Đã ${action} sản phẩm`)
  } catch (error) {
    // Error handled by API
  }
}

onMounted(() => {
  fetchCategories()
  fetchProducts()
})
</script>

<style scoped>
.admin-page {
  padding: var(--space-6);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-6);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.page-header .btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

/* Filters */
.filters-bar {
  display: flex;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.search-box {
  flex: 1;
  position: relative;
}

.search-box svg {
  position: absolute;
  left: var(--space-3);
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
}

.search-box .form-input {
  padding-left: var(--space-10);
}

.filters-bar .form-select {
  width: 180px;
}

/* Card & Table */
.card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: var(--space-3);
  text-align: left;
  border-bottom: 1px solid var(--border-light);
}

.data-table th {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--text-tertiary);
  text-transform: uppercase;
  background-color: var(--gray-50);
}

.data-table td {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.product-cell {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.product-cell img {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  object-fit: cover;
}

.product-info {
  display: flex;
  flex-direction: column;
}

.product-name {
  font-weight: var(--font-medium);
}

.product-brand {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.price-cell {
  display: flex;
  flex-direction: column;
}

.sale-price {
  font-weight: var(--font-semibold);
  color: var(--error);
}

.original-price {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  text-decoration: line-through;
}

.stock-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.stock-badge.in-stock { background-color: var(--success-bg); color: var(--success); }
.stock-badge.low-stock { background-color: var(--warning-bg); color: var(--warning); }
.stock-badge.out-of-stock { background-color: var(--error-bg); color: var(--error); }

.status-badge {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.status-badge.active { background-color: var(--success-bg); color: var(--success); }
.status-badge.inactive { background-color: var(--gray-100); color: var(--text-tertiary); }

.action-buttons {
  display: flex;
  gap: var(--space-2);
}

.btn-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-icon:hover {
  border-color: var(--primary-500);
  color: var(--primary-600);
}

.btn-icon.delete:hover {
  border-color: var(--error);
  color: var(--error);
  background-color: var(--error-bg);
}

.btn-icon.active {
  color: var(--success);
  border-color: var(--success);
}

.btn-icon.active:hover {
  background-color: var(--warning-bg);
  border-color: var(--warning);
  color: var(--warning);
}

.btn-icon.inactive {
  color: var(--text-tertiary);
  border-color: var(--border-light);
}

.btn-icon.inactive:hover {
  background-color: var(--success-bg);
  border-color: var(--success);
  color: var(--success);
}

.empty-text {
  text-align: center;
  color: var(--text-tertiary);
  padding: var(--space-6);
}

/* Form */
.product-form {
  padding: var(--space-4) 0;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.image-previews {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-2);
  flex-wrap: wrap;
}

.image-preview {
  position: relative;
  width: 80px;
  height: 80px;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-md);
}

.remove-image {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: var(--error);
  color: white;
  border: none;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Responsive */
@media (max-width: 768px) {
  .filters-bar {
    flex-direction: column;
  }

  .filters-bar .form-select {
    width: 100%;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: 1;
  }
}
</style>
