<!--
  Footer.vue - Component Footer của website
  Hiển thị thông tin liên hệ, links nhanh và copyright
-->
<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-content">
        <!-- Giới thiệu cửa hàng -->
        <div class="footer-section">
          <h4 class="footer-title">Perfume Shop</h4>
          <p class="footer-text">
            Cửa hàng nước hoa chính hãng với đa dạng các thương hiệu nổi tiếng.
            Cam kết 100% hàng chính hãng.
          </p>
        </div>

        <!-- Liên kết nhanh -->
        <div class="footer-section">
          <h4 class="footer-title">Liên kết nhanh</h4>
          <ul class="footer-links">
            <li><router-link to="/">Trang chủ</router-link></li>
            <li><router-link to="/search">Sản phẩm</router-link></li>
            <li><router-link to="/cart">Giỏ hàng</router-link></li>
            <li><router-link to="/orders">Đơn hàng</router-link></li>
          </ul>
        </div>

        <!-- Hỗ trợ khách hàng -->
        <div class="footer-section">
          <h4 class="footer-title">Hỗ trợ khách hàng</h4>
          <ul class="footer-links">
            <li><a href="#">Hướng dẫn mua hàng</a></li>
            <li><a href="#">Chính sách đổi trả</a></li>
            <li><a href="#">Chính sách vận chuyển</a></li>
            <li><a href="#">Câu hỏi thường gặp</a></li>
          </ul>
        </div>

        <!-- Thông tin liên hệ -->
        <div class="footer-section">
          <h4 class="footer-title">Liên hệ</h4>
          <ul class="footer-contact">
            <!-- Địa chỉ -->
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>123 Đường ABC, Quận XYZ, TP.HCM</span>
            </li>
            <!-- Điện thoại -->
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <span>0123 456 789</span>
            </li>
            <!-- Email -->
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect width="20" height="16" x="2" y="4" rx="2"/>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
              <span>contact@perfumeshop.vn</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Copyright -->
      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} Perfume Shop. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
/**
 * Script Setup cho Footer component
 * Hiển thị năm hiện tại trong copyright
 */
import { computed } from 'vue'

// Lấy năm hiện tại
const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
/* CSS Variables cho màu luxury */
.footer {
  --gold: #C9A962;
  --gold-dark: #A88B4A;
  --dark: #1A1A1A;
  --dark-light: #252525;
}

/* Footer container */
.footer {
  position: relative;
  background-color: var(--dark);
  color: rgba(255, 255, 255, 0.6);
  padding: var(--space-16) 0 var(--space-8);
  margin-top: auto;
}

/* Đường kẻ vàng trang trí */
.footer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 30%;
  height: 2px;
  background: var(--gold);
}

/* Grid layout cho nội dung */
.footer-content {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-10);
  margin-bottom: var(--space-10);
}

/* Tiêu đề section */
.footer-title {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--gold);
  text-transform: uppercase;
  letter-spacing: 2px;
  margin-bottom: var(--space-5);
  position: relative;
  padding-bottom: var(--space-3);
}

/* Đường kẻ dưới tiêu đề */
.footer-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 30px;
  height: 1px;
  background: var(--gold);
}

/* Text mô tả */
.footer-text {
  font-size: var(--text-sm);
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.5);
}

/* Links */
.footer-links {
  list-style: none;
}

.footer-links li {
  margin-bottom: var(--space-3);
}

.footer-links a {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.5);
  text-decoration: none;
  transition: all 0.3s ease;
  position: relative;
}

/* Hiệu ứng gạch chân khi hover */
.footer-links a::before {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 1px;
  background: var(--gold);
  transition: width 0.3s ease;
}

.footer-links a:hover {
  color: var(--gold);
}

.footer-links a:hover::before {
  width: 100%;
}

/* Thông tin liên hệ */
.footer-contact {
  list-style: none;
}

.footer-contact li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.5);
}

.footer-contact svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--gold);
}

/* Copyright */
.footer-bottom {
  padding-top: var(--space-8);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 1px;
}

/* Responsive - Tablet */
@media (max-width: 1024px) {
  .footer-content {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Responsive - Mobile */
@media (max-width: 640px) {
  .footer-content {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .footer-title::after {
    left: 50%;
    transform: translateX(-50%);
  }

  .footer-contact li {
    justify-content: center;
  }
}
</style>
