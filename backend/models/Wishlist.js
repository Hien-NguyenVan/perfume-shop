/**
 * Model Wishlist - Quản lý danh sách sản phẩm yêu thích
 * Mỗi user có 1 wishlist duy nhất
 */

const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  // User sở hữu wishlist
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  // Danh sách sản phẩm yêu thích
  products: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }]
}, {
  timestamps: true
});

// Index để tối ưu query
wishlistSchema.index({ user: 1 });

/**
 * Method: Thêm sản phẩm vào wishlist
 * Chỉ thêm nếu chưa có trong danh sách
 */
wishlistSchema.methods.addProduct = async function(productId) {
  if (!this.products.includes(productId)) {
    this.products.push(productId);
    return this.save();
  }
  return this;
};

/**
 * Method: Xóa sản phẩm khỏi wishlist
 */
wishlistSchema.methods.removeProduct = async function(productId) {
  this.products = this.products.filter(
    p => p.toString() !== productId.toString()
  );
  return this.save();
};

/**
 * Method: Kiểm tra sản phẩm có trong wishlist không
 */
wishlistSchema.methods.hasProduct = function(productId) {
  return this.products.some(
    p => p.toString() === productId.toString()
  );
};

/**
 * Static: Lấy hoặc tạo mới wishlist cho user
 */
wishlistSchema.statics.getOrCreate = async function(userId) {
  let wishlist = await this.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await this.create({ user: userId, products: [] });
  }
  return wishlist;
};

module.exports = mongoose.model('Wishlist', wishlistSchema);
