/**
 * Entry Point - Điểm khởi đầu của ứng dụng Vue
 * Khởi tạo Vue app, plugins và mount vào DOM
 */

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Import CSS
import './assets/css/variables.css'  // CSS variables (màu sắc, spacing,...)
import './assets/css/main.css'        // CSS chung toàn ứng dụng

// Tạo Vue app instance
const app = createApp(App)

// Sử dụng Pinia cho state management
app.use(createPinia())

// Sử dụng Vue Router cho điều hướng
app.use(router)

// Mount app vào element có id="app" trong index.html
app.mount('#app')
