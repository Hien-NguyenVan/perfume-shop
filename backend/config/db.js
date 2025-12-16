/**
 * Cấu hình kết nối MongoDB
 * Sử dụng Mongoose ODM để kết nối và thao tác với database
 */

const mongoose = require('mongoose');

/**
 * Hàm kết nối đến MongoDB
 * Đọc connection string từ biến môi trường MONGODB_URI
 */
const connectDB = async () => {
  try {
    // Kết nối đến MongoDB với URI từ .env
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Log lỗi và thoát ứng dụng nếu không kết nối được
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
