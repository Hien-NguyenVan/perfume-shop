/**
 * Model Review - Quản lý đánh giá sản phẩm
 * User có thể đánh giá sản phẩm đã mua (1-5 sao + nhận xét)
 */

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  // Sản phẩm được đánh giá
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  // User đánh giá
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Đơn hàng liên quan (để verify đã mua)
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  // Số sao (1-5)
  rating: {
    type: Number,
    required: [true, 'Đánh giá là bắt buộc'],
    min: [1, 'Đánh giá tối thiểu 1 sao'],
    max: [5, 'Đánh giá tối đa 5 sao']
  },
  // Nhận xét
  comment: {
    type: String,
    trim: true,
    maxlength: [1000, 'Nhận xét tối đa 1000 ký tự']
  },
  // Ảnh đính kèm
  images: [{
    type: String
  }],
  // Đánh dấu đã mua sản phẩm (verified purchase)
  isVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index để tối ưu query
reviewSchema.index({ product: 1 });
reviewSchema.index({ user: 1 });
// Mỗi user chỉ đánh giá 1 lần cho mỗi sản phẩm
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

/**
 * Static: Tính rating trung bình cho sản phẩm
 * Cập nhật rating và reviewCount trong Product model
 */
reviewSchema.statics.calculateAverageRating = async function(productId) {
  // Aggregate để tính trung bình
  const stats = await this.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Cập nhật vào Product
  if (stats.length > 0) {
    await mongoose.model('Product').findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10, // Làm tròn 1 chữ số
      reviewCount: stats[0].count
    });
  } else {
    // Không có review nào -> reset về 0
    await mongoose.model('Product').findByIdAndUpdate(productId, {
      rating: 0,
      reviewCount: 0
    });
  }
};

// Hook: Tự động cập nhật rating sau khi tạo review
reviewSchema.post('save', function() {
  this.constructor.calculateAverageRating(this.product);
});

// Hook: Tự động cập nhật rating sau khi xóa review
reviewSchema.post('deleteOne', { document: true, query: false }, function() {
  this.constructor.calculateAverageRating(this.product);
});

module.exports = mongoose.model('Review', reviewSchema);
