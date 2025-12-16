/**
 * Model Cart - Quản lý giỏ hàng
 * Mỗi user có 1 giỏ hàng duy nhất
 */

const mongoose = require('mongoose');

// Schema cho từng item trong giỏ hàng
const cartItemSchema = new mongoose.Schema({
  // Sản phẩm (reference đến Product)
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  // Số lượng
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Số lượng tối thiểu là 1'],
    default: 1
  },
  // Giá tại thời điểm thêm vào giỏ
  price: {
    type: Number,
    required: true
  }
}, { _id: true });

// Schema giỏ hàng chính
const cartSchema = new mongoose.Schema({
  // User sở hữu giỏ hàng (unique - 1 user 1 giỏ)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  // Danh sách sản phẩm trong giỏ
  items: [cartItemSchema]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index để tối ưu query
cartSchema.index({ user: 1 });

/**
 * Virtual: Tổng số lượng sản phẩm trong giỏ
 */
cartSchema.virtual('totalItems').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

/**
 * Virtual: Tổng tiền (chưa tính giảm giá, phí ship)
 */
cartSchema.virtual('subtotal').get(function() {
  return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

/**
 * Method: Thêm sản phẩm vào giỏ
 * Nếu đã có thì tăng số lượng, nếu chưa thì thêm mới
 */
cartSchema.methods.addItem = async function(productId, quantity, price) {
  const existingItem = this.items.find(
    item => item.product.toString() === productId.toString()
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.price = price; // Cập nhật giá mới nhất
  } else {
    this.items.push({ product: productId, quantity, price });
  }

  return this.save();
};

/**
 * Method: Cập nhật số lượng sản phẩm
 * Nếu quantity <= 0 thì xóa item
 */
cartSchema.methods.updateItemQuantity = async function(itemId, quantity) {
  const item = this.items.id(itemId);
  if (item) {
    if (quantity <= 0) {
      item.deleteOne();
    } else {
      item.quantity = quantity;
    }
  }
  return this.save();
};

/**
 * Method: Xóa sản phẩm khỏi giỏ
 */
cartSchema.methods.removeItem = async function(itemId) {
  this.items = this.items.filter(item => item._id.toString() !== itemId.toString());
  return this.save();
};

/**
 * Method: Xóa toàn bộ giỏ hàng
 */
cartSchema.methods.clearCart = async function() {
  this.items = [];
  return this.save();
};

module.exports = mongoose.model('Cart', cartSchema);
