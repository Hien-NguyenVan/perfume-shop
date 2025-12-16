/**
 * Các hàm tiện ích dùng chung trong ứng dụng
 */

const crypto = require('crypto');

/**
 * Tạo chuỗi ngẫu nhiên
 * @param {number} length - Độ dài chuỗi (mặc định 32)
 * @returns {string} - Chuỗi hex ngẫu nhiên
 */
exports.generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Tạo mã đơn hàng
 * Format: PS + timestamp (base36) + random (4 ký tự)
 * Ví dụ: PSLXK5A1BCDE
 * @returns {string} - Mã đơn hàng unique
 */
exports.generateOrderCode = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PS${timestamp}${random}`;
};

/**
 * Tạo mã voucher ngẫu nhiên
 * @param {number} length - Độ dài mã (mặc định 8)
 * @returns {string} - Mã voucher chữ in hoa + số
 */
exports.generateVoucherCode = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * Tính toán pagination parameters
 * @param {number} page - Trang hiện tại
 * @param {number} limit - Số item mỗi trang
 * @returns {Object} - { page, limit, skip }
 */
exports.paginate = (page = 1, limit = 10) => {
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 10;
  const skip = (pageNum - 1) * limitNum;

  return {
    page: pageNum,
    limit: limitNum,
    skip
  };
};

/**
 * Tạo response pagination chuẩn
 * @param {Array} data - Dữ liệu
 * @param {number} total - Tổng số record
 * @param {number} page - Trang hiện tại
 * @param {number} limit - Số item mỗi trang
 * @returns {Object} - Response với pagination info
 */
exports.paginateResponse = (data, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);

  return {
    data,
    pagination: {
      total,
      totalPages,
      currentPage: page,
      limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

/**
 * Format số tiền sang VND
 * @param {number} price - Số tiền
 * @returns {string} - Chuỗi format "1.000.000 ₫"
 */
exports.formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price);
};

/**
 * Tính phần trăm giảm giá
 * @param {number} originalPrice - Giá gốc
 * @param {number} salePrice - Giá khuyến mãi
 * @returns {number} - Phần trăm giảm (0-100)
 */
exports.calculateDiscount = (originalPrice, salePrice) => {
  if (!salePrice || salePrice >= originalPrice) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
};

/**
 * Loại bỏ dấu tiếng Việt
 * Hữu ích cho tìm kiếm và tạo slug
 * @param {string} str - Chuỗi có dấu
 * @returns {string} - Chuỗi không dấu
 */
exports.removeAccents = (str) => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
};

/**
 * Tạo slug URL-friendly từ chuỗi
 * @param {string} str - Chuỗi gốc
 * @returns {string} - Slug (lowercase, không dấu, dùng dấu gạch ngang)
 */
exports.slugify = (str) => {
  return exports.removeAccents(str)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')      // Loại bỏ ký tự đặc biệt
    .replace(/[\s_-]+/g, '-')       // Thay khoảng trắng bằng dấu gạch
    .replace(/^-+|-+$/g, '');       // Loại bỏ dấu gạch đầu/cuối
};
