/**
 * Model Conversation - Quản lý cuộc hội thoại chat
 * Hỗ trợ chat với bot và chat với nhân viên
 */

const mongoose = require('mongoose');

// Schema cho từng tin nhắn
const messageSchema = new mongoose.Schema({
  // Người gửi (null nếu là bot)
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // Loại người gửi: customer, staff, hoặc bot
  senderType: {
    type: String,
    enum: ['customer', 'staff', 'bot'],
    required: true
  },
  // Nội dung tin nhắn
  content: {
    type: String,
    required: true
  },
  // Đã đọc chưa
  read: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Schema conversation chính
const conversationSchema = new mongoose.Schema({
  // Khách hàng tạo conversation
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Nhân viên được gán xử lý (null = chưa có ai)
  assignedStaff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  /**
   * Trạng thái conversation:
   * - bot: Đang chat với bot tự động
   * - waiting: Khách yêu cầu nói chuyện với nhân viên, đang chờ
   * - active: Đang chat với nhân viên
   * - closed: Đã đóng
   */
  status: {
    type: String,
    enum: ['bot', 'waiting', 'active', 'closed'],
    default: 'bot'
  },
  // Đếm số tin chưa đọc
  unreadCount: {
    customer: { type: Number, default: 0 },  // Tin staff gửi, khách chưa đọc
    staff: { type: Number, default: 0 }      // Tin khách gửi, staff chưa đọc
  },
  // Danh sách tin nhắn
  messages: [messageSchema],
  // Thời gian tin nhắn cuối cùng
  lastMessageAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index để tối ưu query
conversationSchema.index({ customer: 1 });
conversationSchema.index({ assignedStaff: 1 });
conversationSchema.index({ status: 1 });
conversationSchema.index({ lastMessageAt: -1 });

/**
 * Middleware: Tự động cập nhật lastMessageAt khi có tin nhắn mới
 */
conversationSchema.pre('save', function(next) {
  if (this.isModified('messages')) {
    this.lastMessageAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Conversation', conversationSchema);
