/**
 * Model Voucher - Quản lý mã giảm giá
 * Hỗ trợ giảm theo % hoặc số tiền cố định
 */

const mongoose = require('mongoose');

const voucherSchema = new mongoose.Schema({
  // Mã giảm giá (tự động chuyển thành chữ hoa)
  code: {
    type: String,
    required: [true, 'Mã giảm giá là bắt buộc'],
    unique: true,
    uppercase: true,
    trim: true,
    minlength: [4, 'Mã giảm giá tối thiểu 4 ký tự'],
    maxlength: [20, 'Mã giảm giá tối đa 20 ký tự']
  },
  // Mô tả voucher
  description: {
    type: String,
    trim: true
  },
  // Loại giảm: 'percent' (%) hoặc 'fixed' (số tiền)
  type: {
    type: String,
    enum: ['percent', 'fixed'],
    required: [true, 'Loại giảm giá là bắt buộc']
  },
  // Giá trị giảm (% hoặc VNĐ tùy type)
  value: {
    type: Number,
    required: [true, 'Giá trị giảm là bắt buộc'],
    min: [0, 'Giá trị giảm không được âm']
  },
  // Giá trị đơn hàng tối thiểu để áp dụng
  minOrderValue: {
    type: Number,
    default: 0,
    min: [0, 'Đơn tối thiểu không được âm']
  },
  // Số tiền giảm tối đa (chỉ áp dụng với type='percent')
  maxDiscount: {
    type: Number,
    min: [0, 'Giảm tối đa không được âm']
  },
  // Giới hạn số lần sử dụng (null = không giới hạn)
  usageLimit: {
    type: Number,
    default: null
  },
  // Số lần đã sử dụng
  usedCount: {
    type: Number,
    default: 0
  },
  // Ngày bắt đầu hiệu lực
  startDate: {
    type: Date,
    default: Date.now
  },
  // Ngày hết hạn
  endDate: {
    type: Date,
    required: [true, 'Ngày kết thúc là bắt buộc']
  },
  // Trạng thái hoạt động
  isActive: {
    type: Boolean,
    default: true
  },
  // Hiển thị công khai hay chỉ nhập mã mới dùng được
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index để tối ưu query
voucherSchema.index({ code: 1 });
voucherSchema.index({ isActive: 1 });
voucherSchema.index({ isPublic: 1 });
voucherSchema.index({ endDate: 1 });

/**
 * Virtual: Kiểm tra voucher có còn hiệu lực không
 */
voucherSchema.virtual('isValid').get(function() {
  const now = new Date();
  return (
    this.isActive &&
    now >= this.startDate &&
    now <= this.endDate &&
    (this.usageLimit === null || this.usedCount < this.usageLimit)
  );
});

/**
 * Method: Tính số tiền được giảm
 * @param {number} orderTotal - Tổng tiền đơn hàng
 * @returns {number} - Số tiền được giảm
 */
voucherSchema.methods.calculateDiscount = function(orderTotal) {
  if (!this.isValid) return 0;
  if (orderTotal < this.minOrderValue) return 0;

  let discount = 0;

  if (this.type === 'percent') {
    // Giảm theo %
    discount = (orderTotal * this.value) / 100;
    // Áp dụng giới hạn giảm tối đa
    if (this.maxDiscount && discount > this.maxDiscount) {
      discount = this.maxDiscount;
    }
  } else {
    // Giảm số tiền cố định
    discount = this.value;
  }

  // Không được giảm quá tổng đơn hàng
  return Math.min(discount, orderTotal);
};

/**
 * Method: Sử dụng voucher (tăng số lần sử dụng)
 */
voucherSchema.methods.use = async function() {
  this.usedCount += 1;
  return this.save();
};

/**
 * Static: Tìm voucher hợp lệ theo mã
 */
voucherSchema.statics.findValidByCode = async function(code) {
  const now = new Date();
  return this.findOne({
    code: code.toUpperCase(),
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
    $or: [
      { usageLimit: null },
      { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
    ]
  });
};

module.exports = mongoose.model('Voucher', voucherSchema);
