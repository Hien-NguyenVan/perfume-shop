/**
 * Model Banner - Quản lý banner/chiến dịch quảng cáo
 * Mỗi chiến dịch có thể chứa nhiều ảnh banner
 */

const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  // Tên chiến dịch
  name: {
    type: String,
    required: [true, 'Tên chiến dịch là bắt buộc'],
    trim: true,
    maxlength: [100, 'Tên chiến dịch tối đa 100 ký tự']
  },
  // Mô tả chiến dịch
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Mô tả tối đa 500 ký tự']
  },
  // Danh sách ảnh banner
  images: [{
    url: { type: String, required: true },   // URL ảnh
    link: { type: String, default: '' },      // Link khi click vào banner
    order: { type: Number, default: 0 }       // Thứ tự hiển thị
  }],
  // Trạng thái hoạt động
  isActive: {
    type: Boolean,
    default: true
  },
  // Ngày bắt đầu hiển thị (null = ngay lập tức)
  startDate: {
    type: Date,
    default: null
  },
  // Ngày kết thúc (null = vĩnh viễn)
  endDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index để tối ưu query
bannerSchema.index({ isActive: 1 });
bannerSchema.index({ startDate: 1, endDate: 1 });

/**
 * Virtual: Kiểm tra chiến dịch có đang hiệu lực không
 */
bannerSchema.virtual('isValid').get(function() {
  if (!this.isActive) return false;

  const now = new Date();

  // Kiểm tra ngày bắt đầu
  if (this.startDate && now < this.startDate) return false;

  // Kiểm tra ngày kết thúc
  if (this.endDate && now > this.endDate) return false;

  return true;
});

/**
 * Static: Lấy danh sách chiến dịch đang hoạt động
 * Chỉ lấy những chiến dịch có ít nhất 1 ảnh
 */
bannerSchema.statics.getActiveCampaigns = async function() {
  const now = new Date();

  return this.find({
    isActive: true,
    $and: [
      {
        $or: [
          { startDate: null },
          { startDate: { $lte: now } }
        ]
      },
      {
        $or: [
          { endDate: null },
          { endDate: { $gte: now } }
        ]
      }
    ],
    'images.0': { $exists: true }  // Phải có ít nhất 1 ảnh
  }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Banner', bannerSchema);
