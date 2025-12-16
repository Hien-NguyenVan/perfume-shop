<!--
  Search.vue - Trang tìm kiếm sản phẩm
  Hiển thị kết quả tìm kiếm với bộ lọc và chế độ xem grid/list
-->
<template>
  <div class="search-page">
    <div class="container py-6">
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <router-link to="/">Trang chủ</router-link>
        <span class="separator">/</span>
        <span>{{ searchQuery ? 'Tìm kiếm' : 'Sản phẩm' }}</span>
      </nav>

      <div class="search-header">
        <h1 class="page-title">
          {{ searchQuery ? `Kết quả tìm kiếm cho "${searchQuery}"` : 'Tất cả sản phẩm' }}
        </h1>
        <p class="search-count" v-if="!loading">
          {{ totalProducts }} sản phẩm
        </p>
      </div>

      <div class="search-layout">
        <!-- Filter Sidebar -->
        <aside class="filter-sidebar">
          <div class="filter-section">
            <h3 class="filter-title">Danh mục</h3>
            <div class="filter-options">
              <label v-for="category in categories" :key="category._id" class="filter-option">
                <input
                  type="checkbox"
                  :value="category._id"
                  v-model="filters.categories"
                  @change="applyFilters"
                />
                <span>{{ category.name }}</span>
              </label>
            </div>
          </div>

          <div class="filter-section">
            <h3 class="filter-title">Giá</h3>
            <div class="price-inputs">
              <input
                type="number"
                v-model.number="filters.minPrice"
                placeholder="Từ"
                class="form-input"
              />
              <span>-</span>
              <input
                type="number"
                v-model.number="filters.maxPrice"
                placeholder="Đến"
                class="form-input"
              />
            </div>
            <button @click="applyFilters" class="btn btn-outline btn-sm btn-block mt-2">
              Áp dụng
            </button>
          </div>

          <div class="filter-section">
            <h3 class="filter-title">Thương hiệu</h3>
            <div class="filter-options">
              <label v-for="brand in brands" :key="brand" class="filter-option">
                <input type="checkbox" :value="brand" v-model="filters.brands" @change="applyFilters" />
                <span>{{ brand }}</span>
              </label>
            </div>
          </div>

          <button @click="clearFilters" class="btn btn-outline btn-block mt-4">
            Xóa bộ lọc
          </button>
        </aside>

        <!-- Products Grid -->
        <div class="products-section">
          <!-- Sort Bar -->
          <div class="sort-bar">
            <div class="view-options">
              <button
                @click="viewMode = 'grid'"
                :class="['view-btn', { active: viewMode === 'grid' }]"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="7" height="7"/>
                  <rect x="14" y="3" width="7" height="7"/>
                  <rect x="3" y="14" width="7" height="7"/>
                  <rect x="14" y="14" width="7" height="7"/>
                </svg>
              </button>
              <button
                @click="viewMode = 'list'"
                :class="['view-btn', { active: viewMode === 'list' }]"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>
            </div>

            <select v-model="sortBy" @change="applyFilters" class="form-select sort-select">
              <option value="createdAt">Mới nhất</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
              <option value="name">Tên A-Z</option>
              <option value="rating">Đánh giá cao nhất</option>
            </select>
          </div>

          <!-- Loading -->
          <Loading v-if="loading" />

          <!-- No Results -->
          <div v-else-if="products.length === 0" class="no-results">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <h3>Không tìm thấy sản phẩm</h3>
            <p>Thử thay đổi từ khóa hoặc bộ lọc</p>
          </div>

          <!-- Products Grid -->
          <div v-else :class="['products-grid', viewMode]">
            <ProductCard
              v-for="product in products"
              :key="product._id"
              :product="product"
              :view-mode="viewMode"
            />
          </div>

          <!-- Pagination -->
          <Pagination
            v-if="totalPages > 1"
            :current-page="currentPage"
            :total-pages="totalPages"
            @update:currentPage="changePage"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang Search
 * - Tìm kiếm sản phẩm theo từ khóa
 * - Filter theo danh mục, giá, thương hiệu
 * - Chuyển đổi chế độ xem grid/list
 */
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productAPI, categoryAPI } from '@/services/api'
import ProductCard from '@/components/product/ProductCard.vue'
import Pagination from '@/components/common/Pagination.vue'
import Loading from '@/components/common/Loading.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const products = ref([])
const categories = ref([])
const totalProducts = ref(0)
const totalPages = ref(0)
const currentPage = ref(1)
const viewMode = ref('grid')
const sortBy = ref('createdAt')

const filters = ref({
  categories: [],
  minPrice: null,
  maxPrice: null,
  brands: []
})

const brands = ref([])

const searchQuery = computed(() => route.query.q || '')

const fetchBrands = async () => {
  try {
    const response = await productAPI.getBrands()
    brands.value = response.data
  } catch (error) {
    console.error('Error fetching brands:', error)
  }
}

const fetchCategories = async () => {
  try {
    const response = await categoryAPI.getAll({ active: 'true' })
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
      limit: 12,
      sort: sortBy.value
    }

    // Add search query if provided
    if (searchQuery.value) {
      params.q = searchQuery.value
    }

    // Add category filter
    if (filters.value.categories.length > 0) {
      params.category = filters.value.categories.join(',')
    }

    // Add price filter
    if (filters.value.minPrice) {
      params.minPrice = filters.value.minPrice
    }
    if (filters.value.maxPrice) {
      params.maxPrice = filters.value.maxPrice
    }

    // Add brand filter
    if (filters.value.brands.length > 0) {
      params.brand = filters.value.brands.join(',')
    }

    // Use search API if there's a query, otherwise use getAll
    const response = searchQuery.value
      ? await productAPI.search(params)
      : await productAPI.getAll(params)

    products.value = response.data
    totalProducts.value = response.pagination?.total || 0
    totalPages.value = response.pagination?.totalPages || 0
  } catch (error) {
    console.error('Error fetching products:', error)
    products.value = []
    totalProducts.value = 0
  } finally {
    loading.value = false
  }
}

const applyFilters = () => {
  currentPage.value = 1
  fetchProducts()
}

const clearFilters = () => {
  filters.value = {
    categories: [],
    minPrice: null,
    maxPrice: null,
    brands: []
  }
  sortBy.value = 'createdAt'
  currentPage.value = 1
  fetchProducts()
}

const changePage = (page) => {
  currentPage.value = page
  fetchProducts()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(() => route.query.q, () => {
  currentPage.value = 1
  fetchProducts()
})

onMounted(() => {
  fetchCategories()
  fetchBrands()
  fetchProducts()
})
</script>

<style scoped>
.search-page {
  min-height: calc(100vh - 140px);
  background-color: var(--bg-secondary);
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.breadcrumb a {
  color: var(--text-secondary);
  text-decoration: none;
}

.breadcrumb a:hover {
  color: var(--primary-600);
}

.breadcrumb .separator {
  color: var(--text-tertiary);
}

.search-header {
  margin-bottom: var(--space-6);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.search-count {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.search-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: var(--space-6);
}

/* Filter Sidebar */
.filter-sidebar {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  height: fit-content;
  position: sticky;
  top: var(--space-4);
}

.filter-section {
  padding-bottom: var(--space-4);
  margin-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.filter-section:last-of-type {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.filter-title {
  font-family: var(--font-heading);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-3);
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.filter-option {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.filter-option:hover {
  color: var(--text-primary);
}

.filter-option input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--primary-600);
}

.price-inputs {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.price-inputs .form-input {
  width: 100%;
  padding: var(--space-2);
  font-size: var(--text-sm);
}

/* Products Section */
.products-section {
  flex: 1;
}

.sort-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-4);
  margin-bottom: var(--space-4);
}

.view-options {
  display: flex;
  gap: var(--space-2);
}

.view-btn {
  padding: var(--space-2);
  color: var(--text-tertiary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background: transparent;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.view-btn:hover,
.view-btn.active {
  color: var(--primary-600);
  border-color: var(--primary-600);
}

.sort-select {
  width: auto;
  min-width: 180px;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
}

.products-grid {
  display: grid;
  gap: var(--space-4);
}

.products-grid.grid {
  grid-template-columns: repeat(3, 1fr);
}

.products-grid.list {
  grid-template-columns: 1fr;
}

.no-results {
  text-align: center;
  padding: var(--space-12);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
}

.no-results svg {
  color: var(--text-tertiary);
  margin-bottom: var(--space-4);
}

.no-results h3 {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.no-results p {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

/* Responsive */
@media (max-width: 1024px) {
  .search-layout {
    grid-template-columns: 220px 1fr;
  }

  .products-grid.grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .search-layout {
    grid-template-columns: 1fr;
  }

  .filter-sidebar {
    position: static;
    order: -1;
  }

  .products-grid.grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .sort-bar {
    flex-direction: column;
    gap: var(--space-3);
  }

  .sort-select {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .products-grid.grid {
    grid-template-columns: 1fr;
  }
}
</style>
