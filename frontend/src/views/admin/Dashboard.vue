<!--
  Dashboard.vue - Trang tổng quan admin
  Hiển thị thống kê doanh thu, đơn hàng, cảnh báo hệ thống và biểu đồ
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Tổng quan hoạt động kinh doanh</p>
      </div>
      <div class="header-right">
        <span class="last-update">Cập nhật: {{ lastUpdate }}</span>
        <button class="btn btn-outline btn-sm" @click="refreshData">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M23 4v6h-6M1 20v-6h6"/>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
          </svg>
          Làm mới
        </button>
      </div>
    </div>

    <!-- Stats Cards - Row 1 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon today-revenue">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 6v12M8 10h8M8 14h8"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Doanh thu hôm nay</span>
          <span class="stat-value">{{ formatPrice(stats.todayRevenue || 0) }}</span>
          <span class="stat-sub">{{ stats.todayOrders || 0 }} đơn hàng</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon month-revenue">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Doanh thu tháng</span>
          <span class="stat-value">{{ formatPrice(stats.monthRevenue || 0) }}</span>
          <div class="stat-growth" :class="revenueGrowth >= 0 ? 'positive' : 'negative'">
            <svg v-if="revenueGrowth >= 0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
            <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/>
              <polyline points="17 18 23 18 23 12"/>
            </svg>
            <span>{{ revenueGrowth >= 0 ? '+' : '' }}{{ revenueGrowth }}%</span>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon orders">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Tổng đơn hàng</span>
          <span class="stat-value">{{ stats.totalOrders || 0 }}</span>
          <span class="stat-sub">{{ stats.monthOrders || 0 }} trong tháng</span>
        </div>
      </div>

      <div class="stat-card highlight-warning" v-if="stats.pendingOrders > 0">
        <div class="stat-icon pending">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Chờ xử lý</span>
          <span class="stat-value">{{ stats.pendingOrders || 0 }}</span>
          <router-link to="/admin/orders?status=pending" class="stat-action">Xử lý ngay</router-link>
        </div>
      </div>
      <div class="stat-card" v-else>
        <div class="stat-icon pending">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Chờ xử lý</span>
          <span class="stat-value">0</span>
          <span class="stat-sub">Không có đơn chờ</span>
        </div>
      </div>
    </div>

    <!-- Stats Cards - Row 2 -->
    <div class="stats-grid stats-grid-secondary">
      <div class="stat-card stat-card-sm">
        <div class="stat-icon products">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Sản phẩm</span>
          <span class="stat-value-sm">{{ stats.totalProducts || 0 }}</span>
        </div>
      </div>

      <div class="stat-card stat-card-sm">
        <div class="stat-icon users">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Khách hàng</span>
          <span class="stat-value-sm">{{ stats.totalUsers || 0 }}</span>
        </div>
      </div>

      <div class="stat-card stat-card-sm">
        <div class="stat-icon total-revenue">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Tổng doanh thu</span>
          <span class="stat-value-sm">{{ formatShortPrice(stats.totalRevenue || 0) }}</span>
        </div>
      </div>

      <div class="stat-card stat-card-sm" :class="{ 'highlight-error': alerts.outOfStockProducts > 0 }">
        <div class="stat-icon stock">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Hết hàng</span>
          <span class="stat-value-sm">{{ alerts.outOfStockProducts || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- Alerts Section -->
    <div v-if="hasAlerts" class="alerts-section">
      <h2 class="section-title">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        Cảnh báo hệ thống
      </h2>
      <div class="alerts-grid">
        <div v-if="alerts.lowStockCount > 0" class="alert-card alert-warning">
          <div class="alert-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4"/>
            </svg>
          </div>
          <div class="alert-content">
            <span class="alert-title">Sản phẩm sắp hết hàng</span>
            <span class="alert-count">{{ alerts.lowStockCount }} sản phẩm</span>
          </div>
          <router-link to="/admin/products?stock=low" class="alert-action">Xem chi tiết</router-link>
        </div>

        <div v-if="alerts.longPendingCount > 0" class="alert-card alert-error">
          <div class="alert-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <div class="alert-content">
            <span class="alert-title">Đơn hàng chờ quá lâu</span>
            <span class="alert-count">{{ alerts.longPendingCount }} đơn (> 3 ngày)</span>
          </div>
          <router-link to="/admin/orders?status=pending" class="alert-action">Xử lý ngay</router-link>
        </div>

        <div v-if="alerts.recentCancelledOrders > 0" class="alert-card alert-info">
          <div class="alert-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
          </div>
          <div class="alert-content">
            <span class="alert-title">Đơn hủy gần đây</span>
            <span class="alert-count">{{ alerts.recentCancelledOrders }} đơn (30 ngày)</span>
          </div>
          <router-link to="/admin/orders?status=cancelled" class="alert-action">Xem chi tiết</router-link>
        </div>
      </div>
    </div>

    <div class="dashboard-grid">
      <!-- Revenue Chart -->
      <div class="card card-wide">
        <div class="card-header">
          <h2 class="card-title">Biểu đồ doanh thu</h2>
          <div class="chart-period-selector">
            <button
              v-for="p in ['week', 'month', 'year']"
              :key="p"
              :class="['period-btn', { active: chartPeriod === p }]"
              @click="chartPeriod = p; fetchRevenueChart()"
            >
              {{ p === 'week' ? '7 ngày' : p === 'month' ? 'Tháng này' : 'Năm nay' }}
            </button>
          </div>
        </div>
        <div class="chart-container">
          <div class="chart-summary">
            <div class="summary-item">
              <span class="summary-label">Tổng doanh thu</span>
              <span class="summary-value">{{ formatPrice(revenueChart.summary?.current || 0) }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Kỳ trước</span>
              <span class="summary-value secondary">{{ formatPrice(revenueChart.summary?.previous || 0) }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Tăng trưởng</span>
              <span class="summary-value" :class="revenueChart.summary?.growth >= 0 ? 'positive' : 'negative'">
                {{ revenueChart.summary?.growth >= 0 ? '+' : '' }}{{ revenueChart.summary?.growth || 0 }}%
              </span>
            </div>
          </div>
          <div class="simple-chart">
            <div class="chart-bars">
              <div
                v-for="(item, index) in revenueChart.chartData"
                :key="index"
                class="chart-bar-wrapper"
              >
                <div
                  class="chart-bar"
                  :style="{ height: getBarHeight(item.revenue) + '%' }"
                  :title="`${item._id}: ${formatPrice(item.revenue)}`"
                >
                  <span class="bar-value" v-if="item.revenue > 0">{{ formatShortPrice(item.revenue) }}</span>
                </div>
                <span class="bar-label">{{ formatChartLabel(item._id) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Orders by Status -->
      <div class="card">
        <h2 class="card-title">Đơn hàng theo trạng thái</h2>
        <div class="status-list">
          <div v-for="item in ordersByStatus" :key="item.status" class="status-item">
            <div class="status-info">
              <span :class="['status-badge', `status-${item.status}`]">
                {{ getStatusText(item.status) }}
              </span>
              <span class="status-count">{{ item.count }} đơn</span>
            </div>
            <div class="status-bar">
              <div
                class="status-bar-fill"
                :style="{ width: getStatusPercent(item.count) + '%' }"
                :class="`bg-${item.status}`"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="card card-wide">
        <div class="card-header">
          <h2 class="card-title">Đơn hàng gần đây</h2>
          <router-link to="/admin/orders" class="view-all">Xem tất cả</router-link>
        </div>
        <div class="orders-table">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Sản phẩm</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Thời gian</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in recentOrders" :key="order._id">
                <td>
                  <router-link :to="`/admin/orders?id=${order._id}`" class="order-link">
                    {{ order.orderCode }}
                  </router-link>
                </td>
                <td>{{ order.shippingAddress?.name || order.user?.name || '-' }}</td>
                <td>{{ order.items?.length || 0 }} sản phẩm</td>
                <td class="price-cell">{{ formatPrice(order.total) }}</td>
                <td>
                  <span :class="['status-badge', `status-${order.status}`]">
                    {{ getStatusText(order.status) }}
                  </span>
                </td>
                <td class="time-cell">{{ formatTime(order.createdAt) }}</td>
              </tr>
              <tr v-if="recentOrders.length === 0">
                <td colspan="6" class="empty-text">Chưa có đơn hàng nào</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Best Sellers -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Sản phẩm bán chạy</h2>
          <router-link to="/admin/statistics" class="view-all">Xem tất cả</router-link>
        </div>
        <div class="best-sellers">
          <div v-for="(product, index) in bestSellers" :key="product._id" class="product-item">
            <span class="product-rank" :class="{ 'top-3': index < 3 }">{{ index + 1 }}</span>
            <img :src="product.images?.[0] || '/placeholder.jpg'" :alt="product.name" class="product-image" />
            <div class="product-info">
              <span class="product-name">{{ product.name }}</span>
              <span class="product-sold">Đã bán: {{ product.soldCount || 0 }}</span>
            </div>
            <span class="product-revenue">{{ formatPrice(product.revenue || 0) }}</span>
          </div>
          <div v-if="bestSellers.length === 0" class="empty-text">
            Chưa có dữ liệu
          </div>
        </div>
      </div>

      <!-- Low Stock Products -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Sản phẩm cần nhập thêm</h2>
          <router-link to="/admin/products?stock=low" class="view-all">Xem tất cả</router-link>
        </div>
        <div class="low-stock-list">
          <div v-for="product in alerts.lowStockProducts" :key="product._id" class="low-stock-item">
            <img :src="product.images?.[0] || '/placeholder.jpg'" :alt="product.name" />
            <div class="product-info">
              <span class="product-name">{{ product.name }}</span>
              <span class="stock-count" :class="{ 'out-of-stock': product.stock === 0 }">
                {{ product.stock === 0 ? 'Hết hàng' : `Còn ${product.stock}` }}
              </span>
            </div>
            <router-link :to="`/admin/products?edit=${product._id}`" class="btn btn-sm btn-outline">
              Cập nhật
            </router-link>
          </div>
          <div v-if="!alerts.lowStockProducts?.length" class="empty-text">
            Không có sản phẩm sắp hết hàng
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script Setup cho trang Dashboard
 * - Fetch thống kê tổng quan, doanh thu, đơn hàng, cảnh báo
 * - Vẽ biểu đồ doanh thu theo thời gian
 * - Hiển thị sản phẩm bán chạy và sắp hết hàng
 */
import { ref, computed, onMounted } from 'vue'
import { statsAPI } from '@/services/api'

// State thống kê
const stats = ref({})
const ordersByStatus = ref([])
const recentOrders = ref([])
const bestSellers = ref([])
const alerts = ref({})
const revenueChart = ref({ chartData: [], summary: {} })
const chartPeriod = ref('week')
const lastUpdate = ref('')

const revenueGrowth = computed(() => {
  return revenueChart.value.summary?.growth || 0
})

const hasAlerts = computed(() => {
  return alerts.value.lowStockCount > 0 ||
         alerts.value.longPendingCount > 0 ||
         alerts.value.recentCancelledOrders > 0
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

const formatTime = (date) => {
  const d = new Date(date)
  const now = new Date()
  const diff = now - d

  if (diff < 60000) return 'Vừa xong'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} phút trước`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} giờ trước`

  return d.toLocaleDateString('vi-VN')
}

const formatChartLabel = (dateStr) => {
  if (!dateStr) return ''
  if (dateStr.length === 7) {
    // Year-month format
    const [year, month] = dateStr.split('-')
    return `T${month}`
  }
  // Full date format
  const parts = dateStr.split('-')
  return `${parts[2]}/${parts[1]}`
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
  const total = ordersByStatus.value.reduce((sum, item) => sum + item.count, 0)
  return total > 0 ? (count / total) * 100 : 0
}

const getBarHeight = (value) => {
  const maxValue = Math.max(...revenueChart.value.chartData.map(item => item.revenue || 0))
  return maxValue > 0 ? Math.max((value / maxValue) * 100, 5) : 5
}

const updateLastUpdate = () => {
  lastUpdate.value = new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchStats = async () => {
  try {
    const response = await statsAPI.getOverview()
    stats.value = response.data
  } catch (error) {
    console.error('Error fetching stats:', error)
  }
}

const fetchOrdersByStatus = async () => {
  try {
    const response = await statsAPI.getOrdersByStatus()
    const data = response.data
    ordersByStatus.value = Object.entries(data).map(([status, count]) => ({
      status,
      count
    }))
  } catch (error) {
    console.error('Error fetching orders by status:', error)
  }
}

const fetchRecentOrders = async () => {
  try {
    const response = await statsAPI.getRecentOrders({ limit: 8 })
    recentOrders.value = response.data
  } catch (error) {
    console.error('Error fetching recent orders:', error)
  }
}

const fetchBestSellers = async () => {
  try {
    const response = await statsAPI.getBestSellers({ limit: 5 })
    const data = response.data.byOrderData || response.data.byProductSold || []
    bestSellers.value = data.map(item => ({
      _id: item._id,
      name: item.name,
      images: item.images,
      soldCount: item.totalSold || item.sold || 0,
      revenue: item.totalRevenue || 0
    }))
  } catch (error) {
    console.error('Error fetching best sellers:', error)
  }
}

const fetchAlerts = async () => {
  try {
    const response = await statsAPI.getAlerts()
    alerts.value = response.data
  } catch (error) {
    console.error('Error fetching alerts:', error)
  }
}

const fetchRevenueChart = async () => {
  try {
    const response = await statsAPI.getRevenue({ period: chartPeriod.value })
    revenueChart.value = response.data
  } catch (error) {
    console.error('Error fetching revenue chart:', error)
  }
}

const refreshData = () => {
  fetchStats()
  fetchOrdersByStatus()
  fetchRecentOrders()
  fetchBestSellers()
  fetchAlerts()
  fetchRevenueChart()
  updateLastUpdate()
}

onMounted(() => {
  refreshData()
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

.header-right {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.last-update {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.stats-grid-secondary {
  margin-bottom: var(--space-6);
}

.stat-card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  transition: all 0.2s ease;
}

.stat-card:hover {
  box-shadow: var(--shadow-md);
}

.stat-card-sm {
  padding: var(--space-3);
}

.stat-card.highlight-warning {
  border-color: var(--warning);
  background-color: rgba(245, 158, 11, 0.05);
}

.stat-card.highlight-error {
  border-color: var(--error);
  background-color: rgba(239, 68, 68, 0.05);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-card-sm .stat-icon {
  width: 40px;
  height: 40px;
}

.stat-icon.today-revenue { background-color: #ecfdf5; color: #059669; }
.stat-icon.month-revenue { background-color: #f0fdf4; color: #16a34a; }
.stat-icon.orders { background-color: #eff6ff; color: #2563eb; }
.stat-icon.pending { background-color: #fef3c7; color: #d97706; }
.stat-icon.products { background-color: #faf5ff; color: #9333ea; }
.stat-icon.users { background-color: #fce7f3; color: #db2777; }
.stat-icon.total-revenue { background-color: #ecfdf5; color: #059669; }
.stat-icon.stock { background-color: #fee2e2; color: #dc2626; }

.stat-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat-label {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  margin-bottom: var(--space-1);
}

.stat-value {
  font-family: var(--font-accent);
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.stat-value-sm {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.stat-sub {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: 2px;
}

.stat-growth {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  margin-top: 4px;
}

.stat-growth.positive { color: var(--success); }
.stat-growth.negative { color: var(--error); }

.stat-action {
  font-size: var(--text-xs);
  color: var(--warning);
  text-decoration: none;
  font-weight: var(--font-medium);
  margin-top: 4px;
}

.stat-action:hover {
  text-decoration: underline;
}

/* Alerts Section */
.alerts-section {
  margin-bottom: var(--space-6);
}

.section-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
}

.section-title svg {
  color: var(--warning);
}

.alerts-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

.alert-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid;
}

.alert-card.alert-warning {
  background-color: #fffbeb;
  border-color: #fcd34d;
}

.alert-card.alert-error {
  background-color: #fef2f2;
  border-color: #fca5a5;
}

.alert-card.alert-info {
  background-color: #eff6ff;
  border-color: #93c5fd;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-warning .alert-icon {
  background-color: #fef3c7;
  color: #d97706;
}

.alert-error .alert-icon {
  background-color: #fee2e2;
  color: #dc2626;
}

.alert-info .alert-icon {
  background-color: #dbeafe;
  color: #2563eb;
}

.alert-content {
  flex: 1;
}

.alert-title {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.alert-count {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.alert-action {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--primary-600);
  text-decoration: none;
  white-space: nowrap;
}

.alert-action:hover {
  text-decoration: underline;
}

/* Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-6);
}

.card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.card-wide {
  grid-column: span 2;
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
}

.card-header .card-title {
  margin-bottom: 0;
}

.card > .card-title {
  margin-bottom: var(--space-4);
}

.view-all {
  font-size: var(--text-sm);
  color: var(--primary-600);
  text-decoration: none;
}

.view-all:hover {
  text-decoration: underline;
}

/* Chart */
.chart-period-selector {
  display: flex;
  gap: var(--space-1);
}

.period-btn {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-xs);
  border-radius: var(--radius-md);
  background: var(--gray-100);
  color: var(--text-secondary);
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.period-btn:hover {
  background: var(--gray-200);
}

.period-btn.active {
  background: var(--primary-600);
  color: white;
}

.chart-container {
  margin-top: var(--space-4);
}

.chart-summary {
  display: flex;
  gap: var(--space-8);
  margin-bottom: var(--space-6);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.summary-item {
  display: flex;
  flex-direction: column;
}

.summary-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-bottom: 4px;
}

.summary-value {
  font-family: var(--font-accent);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.summary-value.secondary {
  color: var(--text-secondary);
}

.summary-value.positive {
  color: var(--success);
}

.summary-value.negative {
  color: var(--error);
}

.simple-chart {
  height: 200px;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 100%;
  gap: var(--space-2);
  padding: 0 var(--space-2);
}

.chart-bar-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
}

.chart-bar {
  width: 100%;
  max-width: 40px;
  background: linear-gradient(180deg, var(--primary-500) 0%, var(--primary-600) 100%);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  position: relative;
  min-height: 4px;
  transition: height 0.3s ease;
}

.chart-bar:hover {
  background: linear-gradient(180deg, var(--primary-400) 0%, var(--primary-500) 100%);
}

.bar-value {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  white-space: nowrap;
}

.bar-label {
  margin-top: var(--space-2);
  font-size: 10px;
  color: var(--text-tertiary);
}

/* Status List */
.status-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.status-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.status-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-badge {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
}

.status-pending { background-color: #fef3c7; color: #92400e; }
.status-confirmed { background-color: #dbeafe; color: #1e40af; }
.status-shipping { background-color: #e0e7ff; color: #3730a3; }
.status-delivered { background-color: #d1fae5; color: #065f46; }
.status-cancelled { background-color: #fee2e2; color: #991b1b; }

.status-count {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.status-bar {
  height: 8px;
  background-color: var(--gray-100);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.status-bar-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.3s ease;
}

.bg-pending { background-color: #f59e0b; }
.bg-confirmed { background-color: #3b82f6; }
.bg-shipping { background-color: #6366f1; }
.bg-delivered { background-color: #10b981; }
.bg-cancelled { background-color: #ef4444; }

/* Orders Table */
.orders-table {
  overflow-x: auto;
}

.orders-table table {
  width: 100%;
  border-collapse: collapse;
}

.orders-table th,
.orders-table td {
  padding: var(--space-3);
  text-align: left;
  border-bottom: 1px solid var(--border-light);
}

.orders-table th {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--text-tertiary);
  text-transform: uppercase;
}

.orders-table td {
  font-size: var(--text-sm);
  color: var(--text-primary);
}

.order-link {
  font-family: var(--font-accent);
  font-weight: var(--font-medium);
  color: var(--primary-600);
  text-decoration: none;
}

.order-link:hover {
  text-decoration: underline;
}

.price-cell {
  font-family: var(--font-accent);
  font-weight: var(--font-medium);
}

.time-cell {
  color: var(--text-tertiary);
  font-size: var(--text-xs);
}

.empty-text {
  text-align: center;
  color: var(--text-tertiary);
  padding: var(--space-4);
}

/* Best Sellers */
.best-sellers {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.best-sellers .product-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.product-rank {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--gray-100);
  border-radius: 50%;
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--text-secondary);
}

.product-rank.top-3 {
  background-color: #fef3c7;
  color: #92400e;
}

.best-sellers .product-image {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  object-fit: cover;
}

.best-sellers .product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.best-sellers .product-name {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.best-sellers .product-sold {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.product-revenue {
  font-family: var(--font-accent);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--success);
}

/* Low Stock */
.low-stock-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.low-stock-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.low-stock-item img {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  object-fit: cover;
}

.low-stock-item .product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.low-stock-item .product-name {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stock-count {
  font-size: var(--text-xs);
  color: var(--warning);
}

.stock-count.out-of-stock {
  color: var(--error);
}

/* Responsive */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .alerts-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .card-wide {
    grid-column: span 1;
  }
}

@media (max-width: 640px) {
  .admin-page {
    padding: var(--space-4);
  }

  .page-header {
    flex-direction: column;
    gap: var(--space-3);
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    flex-direction: row;
  }

  .chart-bars {
    gap: var(--space-1);
  }

  .bar-value {
    display: none;
  }
}
</style>
