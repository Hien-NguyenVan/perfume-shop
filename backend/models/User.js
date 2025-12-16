/**
 * Model User - Quản lý thông tin người dùng
 * Bao gồm: thông tin cá nhân, xác thực, phân quyền
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Họ tên người dùng
  name: {
    type: String,
    required: [true, 'Họ tên là bắt buộc'],
    trim: true,
    maxlength: [50, 'Họ tên tối đa 50 ký tự']
  },
  // Email - dùng làm tài khoản đăng nhập
  email: {
    type: String,
    required: [true, 'Email là bắt buộc'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ']
  },
  // Mật khẩu - không bắt buộc với user OAuth
  password: {
    type: String,
    minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
    select: false // Không trả về password trong query mặc định
  },
  // Số điện thoại
  phone: {
    type: String,
    trim: true
  },
  // Địa chỉ
  address: {
    type: String,
    trim: true
  },
  // URL ảnh đại diện
  avatar: {
    type: String,
    default: ''
  },
  // Vai trò: user (khách), staff (nhân viên), admin (quản trị)
  role: {
    type: String,
    enum: ['user', 'staff', 'admin'],
    default: 'user'
  },
  // Trạng thái tài khoản (true = hoạt động, false = bị khóa)
  isActive: {
    type: Boolean,
    default: true
  },
  // ID tài khoản Google (cho đăng nhập OAuth)
  googleId: {
    type: String,
    sparse: true // Cho phép nhiều document có giá trị null
  },
  // ID tài khoản Facebook (cho đăng nhập OAuth)
  facebookId: {
    type: String,
    sparse: true
  }
}, {
  timestamps: true // Tự động thêm createdAt, updatedAt
});

// Index để tối ưu query
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

/**
 * Middleware: Hash password trước khi lưu
 * Chỉ hash khi password được thay đổi
 */
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  // Tạo salt và hash password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Method: So sánh password khi đăng nhập
 * @param {string} candidatePassword - Password người dùng nhập
 * @returns {boolean} - true nếu khớp
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Method: Loại bỏ thông tin nhạy cảm khi trả về JSON
 */
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
