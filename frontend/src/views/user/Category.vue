<!--
  Category.vue - Trang danh mục sản phẩm
  Hiển thị sản phẩm theo danh mục với bộ lọc giá, thương hiệu
-->
<template>
  <div class="category-page">
    <div class="container py-6">
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <router-link to="/">Trang chủ</router-link>
        <span class="separator">/</span>
        <span>{{ category?.name || 'Danh mục' }}</span>
      </nav>

      <!-- Category Header -->
      <div class="category-header">
        <h1 class="page-title">{{ category?.name }}</h1>
        <p class="category-description" v-if="category?.description">
          {{ category.description }}
        </p>
      </div>

      <div class="category-layout">
        <!-- Filter Sidebar -->
        <aside class="filter-sidebar">
          <div class="filter-section">
            <h3 class="filter-title">Danh mục khác</h3>
            <div class="filter-options">
              <router-link
                v-for="cat in categories"
                :key="cat._id"
                :to="`/category/${cat.slug}`"
                class="category-link"
                :class="{ active: cat.slug === route.params.slug }"
              >
                {{ cat.name }}
              </router-link>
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
            <p class="product-count">{{ totalProducts }} sản phẩm</p>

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
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
              <line x1="7" y1="7" x2="7.01" y2="7"/>
            </svg>
            <h3>Không có sản phẩm</h3>
            <p>Danh mục này chưa có sản phẩm nào</p>
          </div>

          <!-- Products Grid -->
          <div v-else class="products-grid">
            <ProductCard
              v-for="product in products"
              :key="product._id"
              :product="product"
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
 * Script Setup cho trang Category
 * - Fetch sản phẩm theo slug danh mục
 * - Hỗ trợ filter theo giá, thương hiệu
 * - Sắp xếp và phân trang
 */
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { productAPI, categoryAPI } from '@/services/api'
import ProductCard from '@/components/product/ProductCard.vue'
import Pagination from '@/components/common/Pagination.vue'
import Loading from '@/components/common/Loading.vue'

const route = useRoute()

const loading = ref(false)
const category = ref(null)
const categories = ref([])
const products = ref([])
const totalProducts = ref(0)
const totalPages = ref(0)
const currentPage = ref(1)
const sortBy = ref('createdAt')

const filters = ref({
  minPrice: null,
  maxPrice: null,
  brands: []
})

const brands = ref([])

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

    // Find current category
    const slug = route.params.slug
    category.value = categories.value.find(c => c.slug === slug)
  } catch (error) {
    console.error('Error fetching categories:', error)
  }
}

const fetchProducts = async () => {
  if (!category.value) return

  loading.value = true
  try {
    const params = {
      category: category.value._id,
      page: currentPage.value,
      limit: 12,
      sort: sortBy.value
    }

    if (filters.value.minPrice) {
      params.minPrice = filters.value.minPrice
    }
    if (filters.value.maxPrice) {
      params.maxPrice = filters.value.maxPrice
    }
    if (filters.value.brands.length > 0) {
      params.brand = filters.value.brands.join(',')
    }

    const response = await productAPI.getAll(params)
    products.value = response.data
    totalProducts.value = response.pagination.total
    totalPages.value = response.pagination.pages
  } catch (error) {
    console.error('Error fetching products:', error)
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

watch(() => route.params.slug, async () => {
  currentPage.value = 1
  await fetchCategories()
  fetchProducts()
})

onMounted(async () => {
  await fetchCategories()
  fetchBrands()
  fetchProducts()
})
</script>

<style scoped>
.category-page {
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

.category-header {
  margin-bottom: var(--space-6);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-2);
}

.category-description {
  color: var(--text-secondary);
  font-size: var(--text-base);
}

.category-layout {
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

.category-link {
  display: block;
  padding: var(--space-2) var(--space-3);
  color: var(--text-secondary);
  text-decoration: none;
  font-size: var(--text-sm);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.category-link:hover {
  background-color: var(--gray-100);
  color: var(--text-primary);
}

.category-link.active {
  background-color: var(--primary-50);
  color: var(--primary-600);
  font-weight: var(--font-medium);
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

.product-count {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.sort-select {
  width: auto;
  min-width: 180px;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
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
  .category-layout {
    grid-template-columns: 220px 1fr;
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .category-layout {
    grid-template-columns: 1fr;
  }

  .filter-sidebar {
    position: static;
    order: -1;
  }

  .sort-bar {
    flex-direction: column;
    gap: var(--space-3);
    align-items: stretch;
  }

  .sort-select {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .products-grid {
    grid-template-columns: 1fr;
  }
}
</style>
