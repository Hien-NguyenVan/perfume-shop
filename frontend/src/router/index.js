/**
 * Vue Router - Cấu hình điều hướng ứng dụng
 * Định nghĩa routes và navigation guards
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// =============================================
// LAZY LOADING COMPONENTS
// Sử dụng dynamic import để tối ưu bundle size
// =============================================

// Trang người dùng
const Home = () => import('@/views/user/Home.vue')
const ProductDetail = () => import('@/views/user/ProductDetail.vue')
const Category = () => import('@/views/user/Category.vue')
const Search = () => import('@/views/user/Search.vue')
const Cart = () => import('@/views/user/Cart.vue')
const Checkout = () => import('@/views/user/Checkout.vue')
const OrderHistory = () => import('@/views/user/OrderHistory.vue')
const OrderDetail = () => import('@/views/user/OrderDetail.vue')
const Wishlist = () => import('@/views/user/Wishlist.vue')
const Profile = () => import('@/views/user/Profile.vue')
const Login = () => import('@/views/user/Login.vue')
const Register = () => import('@/views/user/Register.vue')
const AuthCallback = () => import('@/views/user/AuthCallback.vue')
const PaymentResult = () => import('@/views/user/PaymentResult.vue')

// Trang quản trị
const AdminDashboard = () => import('@/views/admin/Dashboard.vue')
const AdminProducts = () => import('@/views/admin/ProductManagement.vue')
const AdminCategories = () => import('@/views/admin/CategoryManagement.vue')
const AdminOrders = () => import('@/views/admin/OrderManagement.vue')
const AdminUsers = () => import('@/views/admin/UserManagement.vue')
const AdminVouchers = () => import('@/views/admin/VoucherManagement.vue')
const AdminBanners = () => import('@/views/admin/BannerManagement.vue')
const AdminStatistics = () => import('@/views/admin/Statistics.vue')
const AdminChat = () => import('@/views/admin/ChatManagement.vue')

// =============================================
// ROUTES CONFIGURATION
// =============================================

const routes = [
  // ==================== TRANG NGƯỜI DÙNG ====================
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: 'Trang chủ' }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    meta: { title: 'Chi tiết sản phẩm' }
  },
  {
    path: '/category/:slug',
    name: 'Category',
    component: Category,
    meta: { title: 'Danh mục' }
  },
  {
    path: '/search',
    name: 'Search',
    component: Search,
    meta: { title: 'Tìm kiếm' }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: { title: 'Giỏ hàng' }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: Checkout,
    meta: { title: 'Thanh toán', requiresAuth: true }  // Yêu cầu đăng nhập
  },
  {
    path: '/orders',
    name: 'OrderHistory',
    component: OrderHistory,
    meta: { title: 'Đơn hàng của tôi', requiresAuth: true }
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    component: OrderDetail,
    meta: { title: 'Chi tiết đơn hàng', requiresAuth: true }
  },
  {
    path: '/wishlist',
    name: 'Wishlist',
    component: Wishlist,
    meta: { title: 'Sản phẩm yêu thích', requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { title: 'Tài khoản', requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: 'Đăng nhập', guest: true }  // Chỉ cho guest (chưa đăng nhập)
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { title: 'Đăng ký', guest: true }
  },
  {
    path: '/auth/callback',
    name: 'AuthCallback',
    component: AuthCallback,
    meta: { title: 'Đang đăng nhập...' }  // Xử lý OAuth callback
  },
  {
    path: '/payment-result',
    name: 'PaymentResult',
    component: PaymentResult,
    meta: { title: 'Kết quả thanh toán' }  // Kết quả VNPay
  },

  // ==================== TRANG QUẢN TRỊ ====================
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { title: 'Dashboard', requiresAuth: true, requiresStaff: true }
  },
  {
    path: '/admin/products',
    name: 'AdminProducts',
    component: AdminProducts,
    meta: { title: 'Quản lý sản phẩm', requiresAuth: true, requiresStaff: true }
  },
  {
    path: '/admin/categories',
    name: 'AdminCategories',
    component: AdminCategories,
    meta: { title: 'Quản lý danh mục', requiresAuth: true, requiresStaff: true }
  },
  {
    path: '/admin/orders',
    name: 'AdminOrders',
    component: AdminOrders,
    meta: { title: 'Quản lý đơn hàng', requiresAuth: true, requiresStaff: true }
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: AdminUsers,
    meta: { title: 'Quản lý người dùng', requiresAuth: true, requiresAdmin: true }  // Chỉ Admin
  },
  {
    path: '/admin/vouchers',
    name: 'AdminVouchers',
    component: AdminVouchers,
    meta: { title: 'Quản lý voucher', requiresAuth: true, requiresStaff: true }
  },
  {
    path: '/admin/banners',
    name: 'AdminBanners',
    component: AdminBanners,
    meta: { title: 'Quản lý banner', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/statistics',
    name: 'AdminStatistics',
    component: AdminStatistics,
    meta: { title: 'Thống kê', requiresAuth: true, requiresStaff: true }
  },
  {
    path: '/admin/chat',
    name: 'AdminChat',
    component: AdminChat,
    meta: { title: 'Quản lý Chat', requiresAuth: true, requiresStaff: true }
  },

  // ==================== TRANG 404 ====================
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: 'Không tìm thấy trang' }
  }
]

// =============================================
// TẠO ROUTER INSTANCE
// =============================================

const router = createRouter({
  history: createWebHistory(),  // Sử dụng HTML5 History Mode
  routes,
  // Cuộn lên đầu trang khi chuyển route
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition  // Giữ vị trí khi back/forward
    } else {
      return { top: 0 }
    }
  }
})

// =============================================
// NAVIGATION GUARDS
// Kiểm tra quyền truy cập trước khi vào route
// =============================================

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Cập nhật title trang
  document.title = to.meta.title
    ? `${to.meta.title} | Perfume Shop`
    : 'Perfume Shop'

  // Kiểm tra route yêu cầu đăng nhập
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({
      name: 'Login',
      query: { redirect: to.fullPath }  // Lưu lại để redirect sau khi login
    })
  }

  // Kiểm tra route yêu cầu quyền Staff (staff hoặc admin)
  if (to.meta.requiresStaff && !authStore.isStaff) {
    return next({ name: 'Home' })
  }

  // Kiểm tra route chỉ dành cho Admin
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return next({ name: 'Home' })
  }

  // Chuyển hướng user đã đăng nhập ra khỏi trang guest (login, register)
  if (to.meta.guest && authStore.isAuthenticated) {
    return next({ name: 'Home' })
  }

  next()
})

export default router
