/**
 * Model Order - Quản lý đơn hàng
 * Bao gồm: thông tin sản phẩm, địa chỉ giao hàng, thanh toán, trạng thái
 */

const mongoose = require('mongoose');
const { generateOrderCode } = require('../utils/helpers');

// Schema cho từng sản phẩm trong đơn hàng
const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: { type: String, required: true },      // Lưu tên để hiển thị khi product bị xóa
  price: { type: Number, required: true },     // Giá tại thời điểm mua
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String }                       // Ảnh sản phẩm
}, { _id: false });

// Schema địa chỉ giao hàng
const shippingAddressSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Tên người nhận là bắt buộc'] },
  phone: { type: String, required: [true, 'Số điện thoại là bắt buộc'] },
  email: { type: String, trim: true },
  address: { type: String, required: [true, 'Địa chỉ là bắt buộc'] },
  city: { type: String, required: [true, 'Tỉnh/Thành phố là bắt buộc'] },
  district: { type: String, required: [true, 'Quận/Huyện là bắt buộc'] },
  ward: { type: String }
}, { _id: false });

// Schema đơn hàng chính
const orderSchema = new mongoose.Schema({
  // Mã đơn hàng (tự động tạo, định dạng: PFS-XXXXXX)
  orderCode: {
    type: String,
    unique: true
  },
  // User đặt hàng
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Danh sách sản phẩm
  items: [orderItemSchema],
  // Địa chỉ giao hàng
  shippingAddress: shippingAddressSchema,
  // Tổng tiền hàng (chưa giảm giá, chưa phí ship)
  subtotal: {
    type: Number,
    required: true
  },
  // Số tiền được giảm (từ voucher)
  discount: {
    type: Number,
    default: 0
  },
  // Phí vận chuyển
  shippingFee: {
    type: Number,
    default: 0
  },
  // Tổng thanh toán = subtotal - discount + shippingFee
  total: {
    type: Number,
    required: true
  },
  // Voucher đã sử dụng
  voucher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Voucher'
  },
  voucherCode: { type: String },
  // Phương thức thanh toán: COD hoặc VNPay
  paymentMethod: {
    type: String,
    enum: ['cod', 'vnpay'],
    default: 'cod'
  },
  // Trạng thái thanh toán
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  // Trạng thái đơn hàng
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'],
    default: 'pending'
  },
  // Ghi chú của khách hàng
  note: {
    type: String,
    maxlength: 500
  },
  // Lý do hủy đơn
  cancelReason: { type: String },
  // Thông tin thanh toán VNPay
  vnpayTxnRef: { type: String },
  vnpayTransactionNo: { type: String },
  // Timestamps theo từng trạng thái
  paidAt: Date,
  confirmedAt: Date,
  shippedAt: Date,
  deliveredAt: Date,
  cancelledAt: Date
}, {
  timestamps: true
});

// Index để tối ưu query
orderSchema.index({ orderCode: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

/**
 * Middleware: Tự động tạo mã đơn hàng trước khi lưu
 */
orderSchema.pre('save', function(next) {
  if (!this.orderCode) {
    this.orderCode = generateOrderCode();
  }
  next();
});

/**
 * Middleware: Tự động cập nhật timestamp theo trạng thái
 */
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    switch (this.status) {
      case 'confirmed':
        this.confirmedAt = new Date();
        break;
      case 'shipping':
        this.shippedAt = new Date();
        break;
      case 'delivered':
        this.deliveredAt = new Date();
        // COD: tự động đánh dấu đã thanh toán khi giao thành công
        if (this.paymentMethod === 'cod') {
          this.paymentStatus = 'paid';
        }
        break;
      case 'cancelled':
        this.cancelledAt = new Date();
        break;
    }
  }
  next();
});

/**
 * Static: Lấy đơn hàng theo trạng thái
 */
orderSchema.statics.getByStatus = function(status) {
  return this.find({ status }).sort({ createdAt: -1 });
};

/**
 * Method: Kiểm tra có thể hủy đơn không (chỉ hủy được khi đang pending)
 */
orderSchema.methods.canCancel = function() {
  return this.status === 'pending';
};

/**
 * Method: Kiểm tra có thể chuyển sang trạng thái mới không
 * Đảm bảo luồng: pending -> confirmed -> shipping -> delivered
 */
orderSchema.methods.canUpdateStatus = function(newStatus) {
  const statusFlow = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['shipping', 'cancelled'],
    shipping: ['delivered'],
    delivered: [],
    cancelled: []
  };

  return statusFlow[this.status]?.includes(newStatus);
};

module.exports = mongoose.model('Order', orderSchema);
