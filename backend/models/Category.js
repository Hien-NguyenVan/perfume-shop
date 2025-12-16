/**
 * Model Category - Quản lý danh mục sản phẩm
 * Phân loại sản phẩm theo nhóm (Nam, Nữ, Unisex, Mini,...)
 */

const mongoose = require('mongoose');
const slugify = require('slugify');

const categorySchema = new mongoose.Schema({
  // Tên danh mục
  name: {
    type: String,
    required: [true, 'Tên danh mục là bắt buộc'],
    trim: true,
    unique: true,
    maxlength: [100, 'Tên danh mục tối đa 100 ký tự']
  },
  // Slug URL-friendly (tự động tạo từ tên)
  slug: {
    type: String,
    unique: true
  },
  // Mô tả danh mục
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Mô tả tối đa 500 ký tự']
  },
  // URL ảnh đại diện danh mục
  image: {
    type: String,
    default: ''
  },
  // Trạng thái hiển thị
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index để tối ưu query
categorySchema.index({ slug: 1 });
categorySchema.index({ isActive: 1 });

/**
 * Middleware: Tự động tạo slug từ tên danh mục
 */
categorySchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, locale: 'vi' });
  }
  next();
});

/**
 * Virtual: Đếm số sản phẩm trong danh mục
 * Sử dụng populate virtual để query số lượng
 */
categorySchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'category',
  count: true
});

module.exports = mongoose.model('Category', categorySchema);
