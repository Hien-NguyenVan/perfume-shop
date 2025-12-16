/**
 * Entry Point - Server chính của ứng dụng
 * Khởi tạo Express server, middleware, routes và Socket.io
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const http = require('http');
const connectDB = require('./config/db');
const { initializeSocket } = require('./config/socket');

// Load biến môi trường từ file .env
dotenv.config();

// Khởi tạo Passport cho OAuth
const passport = require('./config/passport');

// Kết nối đến MongoDB
connectDB();

// Tạo thư mục uploads nếu chưa tồn tại
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory');
}

// Khởi tạo Express app
const app = express();

// =============================================
// MIDDLEWARE
// =============================================

// CORS - cho phép frontend truy cập API
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Parse JSON body
app.use(express.json());

// Parse URL-encoded body (form data)
app.use(express.urlencoded({ extended: true }));

// Khởi tạo Passport middleware
app.use(passport.initialize());

// Serve static files từ thư mục uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// =============================================
// API ROUTES
// =============================================

// Auth routes (đăng ký, đăng nhập, OAuth, profile)
app.use('/api/auth', require('./routes/auth'));

// Category routes
app.use('/api/categories', require('./routes/category'));

// Product routes
app.use('/api/products', require('./routes/product'));

// Cart routes
app.use('/api/cart', require('./routes/cart'));

// Order routes
app.use('/api/orders', require('./routes/order'));

// Review routes
app.use('/api/reviews', require('./routes/review'));

// Wishlist routes
app.use('/api/wishlist', require('./routes/wishlist'));

// Voucher routes
app.use('/api/vouchers', require('./routes/voucher'));

// Banner routes
app.use('/api/banners', require('./routes/banner'));

// Admin: User management
app.use('/api/admin/users', require('./routes/user'));

// Admin: Statistics
app.use('/api/admin/stats', require('./routes/stats'));

// Chat routes
app.use('/api/chat', require('./routes/chat'));

// Payment routes (VNPay)
app.use('/api/payment', require('./routes/payment'));

// Health check endpoint - kiểm tra server hoạt động
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// =============================================
// ERROR HANDLING
// =============================================

// Middleware xử lý lỗi chung
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Handler cho route không tồn tại (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// =============================================
// START SERVER
// =============================================

const PORT = process.env.PORT || 5000;

// Tạo HTTP server (cần thiết cho Socket.io)
const server = http.createServer(app);

// Khởi tạo Socket.io cho chat realtime
initializeSocket(server);

// Lắng nghe kết nối
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
