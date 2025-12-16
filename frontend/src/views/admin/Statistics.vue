<!--
  Statistics.vue - Trang thống kê chi tiết
  Hiển thị doanh thu, đơn hàng, sản phẩm bán chạy, khách hàng thân thiết
  Hỗ trợ xuất báo cáo Excel/PDF và lọc theo khoảng thời gian
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">Thống kê</h1>
        <p class="page-subtitle">Phân tích dữ liệu kinh doanh chi tiết</p>
      </div>
      <div class="header-right">
        <div class="export-dropdown">
          <button class="btn btn-outline" @click="showExportMenu = !showExportMenu">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Xuất báo cáo
          </button>
          <div v-if="showExportMenu" class="export-menu">
            <button @click="exportToExcel">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              Xuất Excel
            </button>
            <button @click="exportToPDF">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
              Xuất PDF
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Period Selector -->
    <div class="period-selector">
      <button
        v-for="p in periods"
        :key="p.value"
        :class="['period-btn', { active: period === p.value }]"
        @click="changePeriod(p.value)"
      >
        {{ p.label }}
      </button>
    </div>

    <!-- Stats Summary -->
    <div class="stats-summary">
      <div class="summary-card">
        <div class="summary-header">
          <span class="summary-label">Doanh thu</span>
          <span :class="['growth-badge', revenueGrowth >= 0 ? 'positive' : 'negative']">
            {{ revenueGrowth >= 0 ? '+' : '' }}{{ revenueGrowth }}%
          </span>
        </div>
        <div class="summary-value">{{ formatPrice(currentRevenue) }}</div>
        <div class="summary-compare">Kỳ trước: {{ formatPrice(previousRevenue) }}</div>
      </div>

      <div class="summary-card">
        <div class="summary-header">
          <span class="summary-label">Đơn hàng</span>
          <span class="summary-detail">{{ deliveredOrders }} thành công</span>
        </div>
        <div class="summary-value">{{ totalOrders }}</div>
        <div class="summary-compare">Tỷ lệ hoàn thành: {{ completionRate }}%</div>
      </div>

      <div class="summary-card">
        <div class="summary-header">
          <span class="summary-label">Giá trị TB/đơn</span>
        </div>
        <div class="summary-value">{{ formatPrice(averageOrderValue) }}</div>
        <div class="summary-compare">Trên mỗi đơn hàng thành công</div>
      </div>

      <div class="summary-card">
        <div class="summary-header">
          <span class="summary-label">Khách hàng</span>
          <span class="summary-detail">{{ customerStats.newCustomers || 0 }} mới</span>
        </div>
        <div class="summary-value">{{ customerStats.totalCustomers || 0 }}</div>
        <div class="summary-compare">{{ customerStats.returningCustomers || 0 }} đã mua hàng</div>
      </div>
    </div>

    <!-- Revenue Chart -->
    <div class="card chart-card">
      <div class="card-header">
        <h2 class="card-title">Biểu đồ doanh thu theo thời gian</h2>
        <div class="chart-legend">
          <span class="legend-item">
            <span class="legend-dot revenue"></span> Doanh thu
          </span>
          <span class="legend-item">
            <span class="legend-dot orders"></span> Số đơn
          </span>
        </div>
      </div>
      <div class="chart-container">
        <div v-if="revenueChartData.length === 0" class="empty-chart">
          Chưa có dữ liệu doanh thu
        </div>
        <div v-else class="bar-chart">
          <div class="chart-bars">
            <div
              v-for="(item, index) in revenueChartData"
              :key="index"
              class="bar-item"
            >
              <div class="bar-wrapper">
                <div
                  class="bar revenue-bar"
                  :style="{ height: getBarHeight(item.revenue) + '%' }"
                  :title="`Doanh thu: ${formatPrice(item.revenue)}`"
                >
                  <span class="bar-tooltip" v-if="item.revenue > 0">{{ formatShortPrice(item.revenue) }}</span>
                </div>
              </div>
              <span class="bar-label">{{ formatDate(item._id) }}</span>
              <span class="bar-orders">{{ item.orders || 0 }} đơn</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Analytics Grid -->
    <div class="analytics-grid">
      <!-- Revenue by Category -->
      <div class="card">
        <h2 class="card-title">Doanh thu theo danh mục</h2>
        <div class="category-stats">
          <div v-for="(cat, index) in revenueByCategory" :key="cat._id" class="category-item">
            <div class="category-info">
              <span class="category-rank">{{ index + 1 }}</span>
              <span class="category-name">{{ cat.categoryName || 'Khác' }}</span>
            </div>
            <div class="category-data">
              <span class="category-revenue">{{ formatPrice(cat.totalRevenue) }}</span>
              <span class="category-sold">{{ cat.totalSold }} sp</span>
            </div>
            <div class="category-bar">
              <div
                class="category-fill"
                :style="{ width: getCategoryPercent(cat.totalRevenue) + '%', backgroundColor: categoryColors[index % categoryColors.length] }"
              ></div>
            </div>
          </div>
          <div v-if="revenueByCategory.length === 0" class="empty-text">
            Chưa có dữ liệu
          </div>
        </div>
      </div>

      <!-- Revenue by Brand -->
      <div class="card">
        <h2 class="card-title">Doanh thu theo thương hiệu</h2>
        <div class="brand-stats">
          <div v-for="(brand, index) in revenueByBrand" :key="brand._id" class="brand-item">
            <div class="brand-info">
              <span class="brand-rank">{{ index + 1 }}</span>
              <span class="brand-name">{{ brand._id || 'Khác' }}</span>
            </div>
            <div class="brand-data">
              <span class="brand-revenue">{{ formatPrice(brand.totalRevenue) }}</span>
              <span class="brand-sold">{{ brand.totalSold }} sp</span>
            </div>
            <div class="brand-bar">
              <div
                class="brand-fill"
                :style="{ width: getBrandPercent(brand.totalRevenue) + '%', backgroundColor: brandColors[index % brandColors.length] }"
              ></div>
            </div>
          </div>
          <div v-if="revenueByBrand.length === 0" class="empty-text">
            Chưa có dữ liệu
          </div>
        </div>
      </div>

      <!-- Orders by Status -->
      <div class="card">
        <h2 class="card-title">Đơn hàng theo trạng thái</h2>
        <div class="status-stats">
          <div class="status-chart">
            <div class="pie-chart">
              <svg viewBox="0 0 100 100" class="pie-svg">
                <circle
                  v-for="(segment, index) in pieSegments"
                  :key="index"
                  cx="50" cy="50" r="40"
                  fill="transparent"
                  :stroke="segment.color"
                  stroke-width="20"
                  :stroke-dasharray="segment.dasharray"
                  :stroke-dashoffset="segment.offset"
                  class="pie-segment"
                />
              </svg>
              <div class="pie-center">
                <span class="pie-total">{{ totalOrders }}</span>
                <span class="pie-label">Đơn</span>
              </div>
            </div>
          </div>
          <div class="status-legend">
            <div v-for="(count, status) in ordersByStatus" :key="status" class="legend-row">
              <span :class="['legend-dot', `dot-${status}`]"></span>
              <span class="legend-name">{{ getStatusText(status) }}</span>
              <span class="legend-count">{{ count }}</span>
              <span class="legend-percent">{{ getStatusPercent(count) }}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Customers -->
      <div class="card">
        <h2 class="card-title">Khách hàng thân thiết</h2>
        <div class="top-customers">
          <div v-for="(customer, index) in topCustomers" :key="customer._id" class="customer-item">
            <span class="customer-rank" :class="{ 'top-3': index < 3 }">{{ index + 1 }}</span>
            <div class="customer-avatar">
              {{ customer.name?.charAt(0)?.toUpperCase() || 'K' }}
            </div>
            <div class="customer-info">
              <span class="customer-name">{{ customer.name }}</span>
              <span class="customer-email">{{ customer.email }}</span>
            </div>
            <div class="customer-stats">
              <span class="customer-spent">{{ formatPrice(customer.totalSpent) }}</span>
              <span class="customer-orders">{{ customer.orderCount }} đơn</span>
            </div>
          </div>
          <div v-if="topCustomers.length === 0" class="empty-text">
            Chưa có dữ liệu
          </div>
        </div>
      </div>

      <!-- Best Sellers -->
      <div class="card">
        <h2 class="card-title">Sản phẩm bán chạy nhất</h2>
        <div class="best-sellers-list">
          <div v-for="(product, index) in bestSellers" :key="product._id" class="seller-item">
            <span class="seller-rank" :class="{ 'gold': index === 0, 'silver': index === 1, 'bronze': index === 2 }">
              {{ index + 1 }}
            </span>
            <img :src="getProductImage(product)" :alt="product.name" class="seller-image" />
            <div class="seller-info">
              <span class="seller-name">{{ product.name }}</span>
              <span class="seller-sold">{{ product.totalSold }} đã bán</span>
            </div>
            <span class="seller-revenue">{{ formatPrice(product.totalRevenue) }}</span>
          </div>
          <div v-if="bestSellers.length === 0" class="empty-text">
            Chưa có dữ liệu
          </div>
        </div>
      </div>

      <!-- Slow Products -->
      <div class="card">
        <h2 class="card-title">Sản phẩm cần đẩy mạnh</h2>
        <p class="card-subtitle">Sản phẩm tồn kho nhiều nhưng bán chậm</p>
        <div class="slow-products-list">
          <div v-for="product in slowProducts" :key="product._id" class="slow-item">
            <img :src="getProductImage(product)" :alt="product.name" class="slow-image" />
            <div class="slow-info">
              <span class="slow-name">{{ product.name }}</span>
              <div class="slow-stats">
                <span class="slow-stock">Tồn: {{ product.stock }}</span>
                <span class="slow-sold">Bán: {{ product.sold || 0 }}</span>
              </div>
            </div>
            <span class="slow-price">{{ formatPrice(product.price) }}</span>
          </div>
          <div v-if="slowProducts.length === 0" class="empty-text">
            Không có sản phẩm bán chậm
          </div>
        </div>
      </div>

      <!-- Voucher Stats -->
      <div class="card card-wide">
        <h2 class="card-title">Hiệu quả voucher</h2>
        <div class="voucher-overview">
          <div class="voucher-stat">
            <span class="voucher-stat-value">{{ voucherStats.totalVouchers || 0 }}</span>
            <span class="voucher-stat-label">Tổng voucher</span>
          </div>
          <div class="voucher-stat">
            <span class="voucher-stat-value">{{ voucherStats.activeVouchers || 0 }}</span>
            <span class="voucher-stat-label">Đang hoạt động</span>
          </div>
        </div>
        <div class="voucher-table" v-if="voucherStats.topVouchers?.length">
          <table>
            <thead>
              <tr>
                <th>Mã voucher</th>
                <th>Lượt sử dụng</th>
                <th>Tổng giảm giá</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="voucher in voucherStats.topVouchers" :key="voucher._id">
                <td class="voucher-code">{{ voucher.code }}</td>
                <td>{{ voucher.usageCount }} lượt</td>
                <td class="voucher-discount">{{ formatPrice(voucher.totalDiscount) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty-text">Chưa có dữ liệu sử dụng voucher</div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script xử lý logic trang thống kê
 * - Lấy dữ liệu doanh thu theo thời gian (tuần/tháng/năm)
 * - Thống kê đơn hàng theo trạng thái, doanh thu theo danh mục/thương hiệu
 * - Hiển thị sản phẩm bán chạy, bán chậm và khách hàng thân thiết
 * - Xuất báo cáo ra Excel (CSV) hoặc PDF
 */
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { statsAPI } from '@/services/api'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const periods = [
  { value: 'week', label: '7 ngày' },
  { value: 'month', label: 'Tháng này' },
  { value: 'year', label: 'Năm nay' }
]

const categoryColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']
const brandColors = ['#6366f1', '#14b8a6', '#f97316', '#e11d48', '#a855f7', '#0ea5e9', '#22c55e', '#eab308']

const period = ref('week')
const showExportMenu = ref(false)
const revenueData = ref({ chartData: [], summary: { current: 0, previous: 0, growth: 0 } })
const ordersByStatus = ref({})
const bestSellers = ref([])
const revenueByCategory = ref([])
const revenueByBrand = ref([])
const customerStats = ref({})
const topCustomers = ref([])
const slowProducts = ref([])
const voucherStats = ref({})

const revenueChartData = computed(() => revenueData.value.chartData || [])
const currentRevenue = computed(() => revenueData.value.summary?.current || 0)
const previousRevenue = computed(() => revenueData.value.summary?.previous || 0)
const revenueGrowth = computed(() => revenueData.value.summary?.growth || 0)

const totalOrders = computed(() => {
  return Object.values(ordersByStatus.value).reduce((sum, count) => sum + count, 0)
})

const deliveredOrders = computed(() => ordersByStatus.value.delivered || 0)
const cancelledOrders = computed(() => ordersByStatus.value.cancelled || 0)

const completionRate = computed(() => {
  if (totalOrders.value === 0) return 0
  return Math.round((deliveredOrders.value / totalOrders.value) * 100)
})

const averageOrderValue = computed(() => {
  if (deliveredOrders.value === 0) return 0
  return currentRevenue.value / deliveredOrders.value
})

const maxRevenue = computed(() => {
  if (revenueChartData.value.length === 0) return 0
  return Math.max(...revenueChartData.value.map(item => item.revenue))
})

const maxCategoryRevenue = computed(() => {
  if (revenueByCategory.value.length === 0) return 0
  return Math.max(...revenueByCategory.value.map(item => item.totalRevenue))
})

const maxBrandRevenue = computed(() => {
  if (revenueByBrand.value.length === 0) return 0
  return Math.max(...revenueByBrand.value.map(item => item.totalRevenue))
})

const pieSegments = computed(() => {
  const total = totalOrders.value
  if (total === 0) return []

  const statusColors = {
    pending: '#f59e0b',
    confirmed: '#3b82f6',
    shipping: '#6366f1',
    delivered: '#10b981',
    cancelled: '#ef4444'
  }

  const circumference = 2 * Math.PI * 40
  let currentOffset = 0
  const segments = []

  Object.entries(ordersByStatus.value).forEach(([status, count]) => {
    const percent = count / total
    const dasharray = `${percent * circumference} ${circumference}`
    segments.push({
      status,
      color: statusColors[status],
      dasharray,
      offset: -currentOffset
    })
    currentOffset += percent * circumference
  })

  return segments
})

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price)
}

const formatShortPrice = (price) => {
  if (price >= 1000000000) {
    return `${(price / 1000000000).toFixed(1)}B`
  }
  if (price >= 1000000) {
    return `${(price / 1000000).toFixed(1)}M`
  }
  if (price >= 1000) {
    return `${(price / 1000).toFixed(0)}K`
  }
  return price.toString()
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  if (dateStr.length === 7) {
    const [year, month] = dateStr.split('-')
    return `T${month}`
  }
  const date = new Date(dateStr)
  return `${date.getDate()}/${date.getMonth() + 1}`
}

const getBarHeight = (revenue) => {
  if (maxRevenue.value === 0) return 0
  return Math.max((revenue / maxRevenue.value) * 100, 5)
}

const getCategoryPercent = (revenue) => {
  if (maxCategoryRevenue.value === 0) return 0
  return (revenue / maxCategoryRevenue.value) * 100
}

const getBrandPercent = (revenue) => {
  if (maxBrandRevenue.value === 0) return 0
  return (revenue / maxBrandRevenue.value) * 100
}

const getStatusText = (status) => {
  const statusMap = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    shipping: 'Đang giao',
    delivered: 'Đã giao',
    cancelled: 'Đã hủy'
  }
  return statusMap[status] || status
}

const getStatusPercent = (count) => {
  if (totalOrders.value === 0) return 0
  return Math.round((count / totalOrders.value) * 100)
}

const getProductImage = (product) => {
  const image = product.images?.[0]
  if (!image) return '/placeholder.jpg'
  if (image.startsWith('http')) return image
  return `${API_URL}${image}`
}

const changePeriod = (newPeriod) => {
  period.value = newPeriod
  fetchRevenueData()
}

const fetchRevenueData = async () => {
  try {
    const response = await statsAPI.getRevenue({ period: period.value })
    revenueData.value = response.data
  } catch (error) {
    console.error('Error fetching revenue:', error)
  }
}

const fetchOrdersByStatus = async () => {
  try {
    const response = await statsAPI.getOrdersByStatus()
    ordersByStatus.value = response.data
  } catch (error) {
    console.error('Error fetching orders by status:', error)
  }
}

const fetchBestSellers = async () => {
  try {
    const response = await statsAPI.getBestSellers({ limit: 10 })
    bestSellers.value = response.data.byOrderData || []
  } catch (error) {
    console.error('Error fetching best sellers:', error)
  }
}

const fetchRevenueByCategory = async () => {
  try {
    const response = await statsAPI.getRevenueByCategory()
    revenueByCategory.value = response.data
  } catch (error) {
    console.error('Error fetching revenue by category:', error)
  }
}

const fetchRevenueByBrand = async () => {
  try {
    const response = await statsAPI.getRevenueByBrand()
    revenueByBrand.value = response.data
  } catch (error) {
    console.error('Error fetching revenue by brand:', error)
  }
}

const fetchCustomerStats = async () => {
  try {
    const response = await statsAPI.getCustomerStats()
    customerStats.value = response.data
    topCustomers.value = response.data.topCustomers || []
  } catch (error) {
    console.error('Error fetching customer stats:', error)
  }
}

const fetchSlowProducts = async () => {
  try {
    const response = await statsAPI.getSlowProducts({ limit: 5 })
    slowProducts.value = response.data
  } catch (error) {
    console.error('Error fetching slow products:', error)
  }
}

const fetchVoucherStats = async () => {
  try {
    const response = await statsAPI.getVoucherStats()
    voucherStats.value = response.data
  } catch (error) {
    console.error('Error fetching voucher stats:', error)
  }
}

const exportToExcel = () => {
  // Create CSV content
  let csv = 'Báo cáo Thống kê\n\n'
  csv += 'Tổng quan\n'
  csv += `Doanh thu,${currentRevenue.value}\n`
  csv += `Tăng trưởng,${revenueGrowth.value}%\n`
  csv += `Tổng đơn hàng,${totalOrders.value}\n`
  csv += `Đơn thành công,${deliveredOrders.value}\n\n`

  csv += 'Doanh thu theo danh mục\n'
  csv += 'Danh mục,Doanh thu,Số lượng bán\n'
  revenueByCategory.value.forEach(cat => {
    csv += `${cat.categoryName || 'Khác'},${cat.totalRevenue},${cat.totalSold}\n`
  })

  csv += '\nSản phẩm bán chạy\n'
  csv += 'Tên sản phẩm,Số lượng bán,Doanh thu\n'
  bestSellers.value.forEach(p => {
    csv += `${p.name},${p.totalSold},${p.totalRevenue}\n`
  })

  // Download
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `bao-cao-thong-ke-${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  showExportMenu.value = false
}

const exportToPDF = () => {
  // Simple print-based PDF export
  const printContent = `
    <html>
    <head>
      <title>Báo cáo Thống kê</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #333; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f5f5f5; }
        .summary { display: flex; gap: 20px; margin: 20px 0; }
        .summary-item { padding: 15px; background: #f9f9f9; border-radius: 8px; }
      </style>
    </head>
    <body>
      <h1>Báo cáo Thống kê Kinh doanh</h1>
      <p>Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}</p>

      <h2>Tổng quan</h2>
      <table>
        <tr><td>Doanh thu</td><td>${formatPrice(currentRevenue.value)}</td></tr>
        <tr><td>Tăng trưởng</td><td>${revenueGrowth.value}%</td></tr>
        <tr><td>Tổng đơn hàng</td><td>${totalOrders.value}</td></tr>
        <tr><td>Đơn thành công</td><td>${deliveredOrders.value}</td></tr>
      </table>

      <h2>Doanh thu theo danh mục</h2>
      <table>
        <tr><th>Danh mục</th><th>Doanh thu</th><th>Số lượng</th></tr>
        ${revenueByCategory.value.map(cat => `
          <tr><td>${cat.categoryName || 'Khác'}</td><td>${formatPrice(cat.totalRevenue)}</td><td>${cat.totalSold}</td></tr>
        `).join('')}
      </table>

      <h2>Sản phẩm bán chạy</h2>
      <table>
        <tr><th>Sản phẩm</th><th>Số lượng</th><th>Doanh thu</th></tr>
        ${bestSellers.value.slice(0, 10).map(p => `
          <tr><td>${p.name}</td><td>${p.totalSold}</td><td>${formatPrice(p.totalRevenue)}</td></tr>
        `).join('')}
      </table>
    </body>
    </html>
  `

  const printWindow = window.open('', '_blank')
  printWindow.document.write(printContent)
  printWindow.document.close()
  printWindow.print()
  showExportMenu.value = false
}

const handleClickOutside = (e) => {
  if (!e.target.closest('.export-dropdown')) {
    showExportMenu.value = false
  }
}

onMounted(() => {
  fetchRevenueData()
  fetchOrdersByStatus()
  fetchBestSellers()
  fetchRevenueByCategory()
  fetchRevenueByBrand()
  fetchCustomerStats()
  fetchSlowProducts()
  fetchVoucherStats()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.admin-page {
  padding: var(--space-6);
  background-color: var(--bg-secondary);
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-6);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.page-subtitle {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

/* Export Dropdown */
.export-dropdown {
  position: relative;
}

.export-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: var(--space-2);
  background: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  z-index: 10;
}

.export-menu button {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-primary);
  background: none;
  border: none;
  cursor: pointer;
  white-space: nowrap;
}

.export-menu button:hover {
  background: var(--gray-100);
}

/* Period Selector */
.period-selector {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-6);
}

.period-btn {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background: var(--bg-primary);
  color: var(--text-secondary);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.period-btn:hover {
  border-color: var(--primary-500);
  color: var(--primary-600);
}

.period-btn.active {
  background: var(--primary-600);
  border-color: var(--primary-600);
  color: white;
}

/* Stats Summary */
.stats-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.summary-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-2);
}

.summary-label {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.summary-detail {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.growth-badge {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
}

.growth-badge.positive {
  background: #d1fae5;
  color: #059669;
}

.growth-badge.negative {
  background: #fee2e2;
  color: #dc2626;
}

.summary-value {
  font-family: var(--font-accent);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.summary-compare {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Cards */
.card {
  background: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
}

.card-title {
  font-family: var(--font-heading);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

.card-header .card-title {
  margin-bottom: 0;
}

.card-subtitle {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: calc(-1 * var(--space-2));
  margin-bottom: var(--space-4);
}

.chart-card {
  margin-bottom: var(--space-6);
}

/* Chart Legend */
.chart-legend {
  display: flex;
  gap: var(--space-4);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.revenue { background: var(--primary-600); }
.legend-dot.orders { background: var(--success); }

/* Chart Container */
.chart-container {
  height: 280px;
}

.empty-chart {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
}

.bar-chart {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-bars {
  flex: 1;
  display: flex;
  align-items: flex-end;
  gap: var(--space-2);
  padding-bottom: var(--space-8);
}

.bar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}

.bar-wrapper {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.revenue-bar {
  width: 70%;
  max-width: 50px;
  background: linear-gradient(180deg, var(--primary-400), var(--primary-600));
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  min-height: 4px;
  position: relative;
  transition: all 0.3s ease;
}

.revenue-bar:hover {
  background: linear-gradient(180deg, var(--primary-300), var(--primary-500));
}

.bar-tooltip {
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  font-weight: var(--font-semibold);
  color: var(--text-secondary);
  white-space: nowrap;
}

.bar-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: var(--space-2);
}

.bar-orders {
  font-size: 10px;
  color: var(--text-tertiary);
}

/* Analytics Grid */
.analytics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-6);
}

.card-wide {
  grid-column: span 2;
}

/* Category Stats */
.category-stats, .brand-stats {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.category-item, .brand-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.category-info, .brand-info {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.category-rank, .brand-rank {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-100);
  border-radius: 50%;
  font-size: 10px;
  font-weight: var(--font-bold);
  color: var(--text-secondary);
}

.category-name, .brand-name {
  font-size: var(--text-sm);
  color: var(--text-primary);
  flex: 1;
}

.category-data, .brand-data {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.category-revenue, .brand-revenue {
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--success);
}

.category-sold, .brand-sold {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.category-bar, .brand-bar {
  height: 6px;
  background: var(--gray-100);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.category-fill, .brand-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.3s ease;
}

/* Status Stats */
.status-stats {
  display: flex;
  gap: var(--space-6);
}

.status-chart {
  flex-shrink: 0;
}

.pie-chart {
  position: relative;
  width: 140px;
  height: 140px;
}

.pie-svg {
  transform: rotate(-90deg);
  width: 100%;
  height: 100%;
}

.pie-segment {
  transition: all 0.3s ease;
}

.pie-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.pie-total {
  display: block;
  font-family: var(--font-accent);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.pie-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.status-legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.legend-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.legend-dot.dot-pending { background: #f59e0b; }
.legend-dot.dot-confirmed { background: #3b82f6; }
.legend-dot.dot-shipping { background: #6366f1; }
.legend-dot.dot-delivered { background: #10b981; }
.legend-dot.dot-cancelled { background: #ef4444; }

.legend-name {
  flex: 1;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.legend-count {
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  min-width: 30px;
}

.legend-percent {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  min-width: 35px;
  text-align: right;
}

/* Top Customers */
.top-customers {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.customer-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.customer-rank {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-100);
  border-radius: 50%;
  font-size: 10px;
  font-weight: var(--font-bold);
  color: var(--text-secondary);
}

.customer-rank.top-3 {
  background: #fef3c7;
  color: #92400e;
}

.customer-avatar {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary-400), var(--primary-600));
  color: white;
  border-radius: 50%;
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
}

.customer-info {
  flex: 1;
  min-width: 0;
}

.customer-name {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.customer-email {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.customer-stats {
  text-align: right;
}

.customer-spent {
  display: block;
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--success);
}

.customer-orders {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Best Sellers */
.best-sellers-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.seller-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.seller-rank {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-100);
  border-radius: 50%;
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--text-secondary);
}

.seller-rank.gold { background: #fbbf24; color: white; }
.seller-rank.silver { background: #9ca3af; color: white; }
.seller-rank.bronze { background: #d97706; color: white; }

.seller-image {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  object-fit: cover;
}

.seller-info {
  flex: 1;
  min-width: 0;
}

.seller-name {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.seller-sold {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.seller-revenue {
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--success);
}

/* Slow Products */
.slow-products-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.slow-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.slow-image {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  object-fit: cover;
}

.slow-info {
  flex: 1;
  min-width: 0;
}

.slow-name {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.slow-stats {
  display: flex;
  gap: var(--space-3);
}

.slow-stock {
  font-size: var(--text-xs);
  color: var(--warning);
}

.slow-sold {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.slow-price {
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
}

/* Voucher Stats */
.voucher-overview {
  display: flex;
  gap: var(--space-6);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.voucher-stat {
  text-align: center;
}

.voucher-stat-value {
  display: block;
  font-family: var(--font-accent);
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.voucher-stat-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.voucher-table table {
  width: 100%;
  border-collapse: collapse;
}

.voucher-table th,
.voucher-table td {
  padding: var(--space-3);
  text-align: left;
  border-bottom: 1px solid var(--border-light);
}

.voucher-table th {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--text-tertiary);
  text-transform: uppercase;
}

.voucher-table td {
  font-size: var(--text-sm);
}

.voucher-code {
  font-family: var(--font-accent);
  font-weight: var(--font-medium);
  color: var(--primary-600);
}

.voucher-discount {
  font-family: var(--font-accent);
  font-weight: var(--font-semibold);
  color: var(--error);
}

.empty-text {
  text-align: center;
  color: var(--text-tertiary);
  padding: var(--space-4);
}

/* Responsive */
@media (max-width: 1200px) {
  .stats-summary {
    grid-template-columns: repeat(2, 1fr);
  }

  .analytics-grid {
    grid-template-columns: 1fr;
  }

  .card-wide {
    grid-column: span 1;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: var(--space-4);
  }

  .stats-summary {
    grid-template-columns: 1fr;
  }

  .status-stats {
    flex-direction: column;
  }

  .pie-chart {
    margin: 0 auto;
  }
}

@media (max-width: 640px) {
  .period-selector {
    flex-wrap: wrap;
  }

  .chart-container {
    height: 200px;
  }

  .bar-tooltip {
    display: none;
  }
}
</style>
