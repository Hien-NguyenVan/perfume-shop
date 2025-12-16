/**
 * Validators - Kiểm tra và validate dữ liệu đầu vào
 * Sử dụng express-validator
 */

const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware xử lý kết quả validation
 * Trả về lỗi 400 nếu có validation errors
 */
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu không hợp lệ',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// =============================================
// AUTH VALIDATORS
// =============================================

// Validator cho đăng ký
exports.registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Họ tên không được để trống')
    .isLength({ min: 2, max: 50 }).withMessage('Họ tên phải từ 2-50 ký tự'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email không được để trống')
    .isEmail().withMessage('Email không hợp lệ')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Mật khẩu không được để trống')
    .isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
  body('phone')
    .optional()
    .matches(/^[0-9]{10,11}$/).withMessage('Số điện thoại không hợp lệ')
];

// Validator cho đăng nhập
exports.loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email không được để trống')
    .isEmail().withMessage('Email không hợp lệ'),
  body('password')
    .notEmpty().withMessage('Mật khẩu không được để trống')
];

// =============================================
// PRODUCT VALIDATORS
// =============================================

exports.productValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Tên sản phẩm không được để trống')
    .isLength({ min: 2, max: 200 }).withMessage('Tên sản phẩm phải từ 2-200 ký tự'),
  body('price')
    .notEmpty().withMessage('Giá không được để trống')
    .isNumeric().withMessage('Giá phải là số')
    .custom(value => value > 0).withMessage('Giá phải lớn hơn 0'),
  body('category')
    .notEmpty().withMessage('Danh mục không được để trống')
    .isMongoId().withMessage('Danh mục không hợp lệ'),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('Số lượng tồn kho phải là số nguyên >= 0'),
  body('salePrice')
    .optional({ values: 'falsy' })
    .isNumeric().withMessage('Giá khuyến mãi phải là số')
];

// =============================================
// CATEGORY VALIDATORS
// =============================================

exports.categoryValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Tên danh mục không được để trống')
    .isLength({ min: 2, max: 100 }).withMessage('Tên danh mục phải từ 2-100 ký tự')
];

// =============================================
// ORDER VALIDATORS
// =============================================

exports.orderValidator = [
  body('shippingAddress.name')
    .trim()
    .notEmpty().withMessage('Tên người nhận không được để trống'),
  body('shippingAddress.phone')
    .notEmpty().withMessage('Số điện thoại không được để trống')
    .matches(/^[0-9]{10,11}$/).withMessage('Số điện thoại không hợp lệ'),
  body('shippingAddress.address')
    .trim()
    .notEmpty().withMessage('Địa chỉ không được để trống'),
  body('shippingAddress.city')
    .trim()
    .notEmpty().withMessage('Tỉnh/Thành phố không được để trống'),
  body('shippingAddress.district')
    .trim()
    .notEmpty().withMessage('Quận/Huyện không được để trống'),
  body('paymentMethod')
    .notEmpty().withMessage('Phương thức thanh toán không được để trống')
    .isIn(['cod', 'vnpay']).withMessage('Phương thức thanh toán không hợp lệ')
];

// =============================================
// REVIEW VALIDATORS
// =============================================

exports.reviewValidator = [
  body('rating')
    .notEmpty().withMessage('Đánh giá không được để trống')
    .isInt({ min: 1, max: 5 }).withMessage('Đánh giá phải từ 1-5 sao'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Nhận xét tối đa 1000 ký tự')
];

// =============================================
// VOUCHER VALIDATORS
// =============================================

exports.voucherValidator = [
  body('code')
    .trim()
    .notEmpty().withMessage('Mã giảm giá không được để trống')
    .isLength({ min: 4, max: 20 }).withMessage('Mã giảm giá phải từ 4-20 ký tự')
    .matches(/^[A-Z0-9]+$/).withMessage('Mã giảm giá chỉ chứa chữ in hoa và số'),
  body('type')
    .notEmpty().withMessage('Loại giảm giá không được để trống')
    .isIn(['percent', 'fixed']).withMessage('Loại giảm giá không hợp lệ'),
  body('value')
    .notEmpty().withMessage('Giá trị giảm không được để trống')
    .isNumeric().withMessage('Giá trị giảm phải là số')
    .custom(value => value > 0).withMessage('Giá trị giảm phải lớn hơn 0'),
  body('endDate')
    .notEmpty().withMessage('Ngày kết thúc không được để trống')
    .isISO8601().withMessage('Ngày kết thúc không hợp lệ')
];

// =============================================
// COMMON VALIDATORS
// =============================================

// Validator cho MongoDB ObjectId
exports.mongoIdValidator = [
  param('id')
    .isMongoId().withMessage('ID không hợp lệ')
];

// Validator cho pagination query params
exports.paginationValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Trang phải là số nguyên >= 1'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Giới hạn phải từ 1-100')
];
