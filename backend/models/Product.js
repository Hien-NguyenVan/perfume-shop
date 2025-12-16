/**
 * Model Product - Quản lý thông tin sản phẩm nước hoa
 * Bao gồm: thông tin cơ bản, giá, tồn kho, đánh giá
 */

const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
  // Tên sản phẩm
  name: {
    type: String,
    required: [true, 'Tên sản phẩm là bắt buộc'],
    trim: true,
    maxlength: [200, 'Tên sản phẩm tối đa 200 ký tự']
  },
  // Slug URL-friendly (tự động tạo từ tên)
  slug: {
    type: String,
    unique: true
  },
  // Mô tả chi tiết sản phẩm
  description: {
    type: String,
    trim: true
  },
  // Giá gốc
  price: {
    type: Number,
    required: [true, 'Giá sản phẩm là bắt buộc'],
    min: [0, 'Giá không được âm']
  },
  // Giá khuyến mãi (nếu có)
  salePrice: {
    type: Number,
    min: [0, 'Giá khuyến mãi không được âm']
  },
  // Danh sách URL ảnh sản phẩm
  images: [{
    type: String
  }],
  // Danh mục sản phẩm (reference đến Category)
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Danh mục là bắt buộc']
  },
  // Thương hiệu
  brand: {
    type: String,
    trim: true
  },
  // Dung tích (vd: 50ml, 100ml)
  volume: {
    type: String,
    trim: true
  },
  // Số lượng tồn kho
  stock: {
    type: Number,
    default: 0,
    min: [0, 'Số lượng tồn kho không được âm']
  },
  // Số lượng đã bán
  sold: {
    type: Number,
    default: 0
  },
  // Điểm đánh giá trung bình (0-5)
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  // Số lượng đánh giá
  reviewCount: {
    type: Number,
    default: 0
  },
  // Trạng thái hiển thị
  isActive: {
    type: Boolean,
    default: true
  },
  // Nồng độ hương: Parfum (đậm nhất) -> Body Mist (nhẹ nhất)
  concentration: {
    type: String,
    enum: ['Parfum', 'EDP', 'EDT', 'EDC', 'Body Mist'],
    default: 'EDP'
  },
  // Xuất xứ
  origin: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },   // Bao gồm virtual fields khi convert sang JSON
  toObject: { virtuals: true }
});

// Index để tối ưu query
productSchema.index({ slug: 1 });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ isActive: 1 });
// Text index cho tìm kiếm full-text
productSchema.index({ name: 'text', description: 'text', brand: 'text' });

/**
 * Middleware: Tự động tạo slug từ tên sản phẩm
 * Thêm timestamp để đảm bảo unique
 */
productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    const timestamp = Date.now().toString(36);
    this.slug = slugify(this.name, { lower: true, locale: 'vi' }) + '-' + timestamp;
  }
  next();
});

/**
 * Virtual: Tính phần trăm giảm giá
 */
productSchema.virtual('discountPercent').get(function() {
  if (!this.salePrice || this.salePrice >= this.price) return 0;
  return Math.round(((this.price - this.salePrice) / this.price) * 100);
});

/**
 * Virtual: Giá cuối cùng (giá sale nếu có, không thì giá gốc)
 */
productSchema.virtual('finalPrice').get(function() {
  return this.salePrice && this.salePrice < this.price ? this.salePrice : this.price;
});

/**
 * Virtual: Kiểm tra còn hàng không
 */
productSchema.virtual('inStock').get(function() {
  return this.stock > 0;
});

module.exports = mongoose.model('Product', productSchema);
