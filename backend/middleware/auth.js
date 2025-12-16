/**
 * Middleware xác thực và phân quyền
 * Kiểm tra JWT token và role của user
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware bảo vệ route - yêu cầu đăng nhập
 * Kiểm tra và giải mã JWT token từ header Authorization
 */
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Lấy token từ header Authorization (format: "Bearer <token>")
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Kiểm tra token có tồn tại không
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập để truy cập'
      });
    }

    try {
      // Giải mã và xác thực token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Lấy thông tin user từ database (không lấy password)
      req.user = await User.findById(decoded.userId).select('-password');

      // Kiểm tra user có tồn tại không
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Người dùng không tồn tại'
        });
      }

      // Kiểm tra tài khoản có bị khóa không
      if (!req.user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Tài khoản đã bị khóa'
        });
      }

      // Gắn user vào request để sử dụng ở các middleware/controller tiếp theo
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token không hợp lệ hoặc đã hết hạn'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware chỉ cho phép Admin truy cập
 * Phải sử dụng sau middleware protect
 */
exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Bạn không có quyền truy cập'
    });
  }
};

/**
 * Middleware cho phép Staff hoặc Admin truy cập
 * Phải sử dụng sau middleware protect
 */
exports.staff = (req, res, next) => {
  if (req.user && (req.user.role === 'staff' || req.user.role === 'admin')) {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Bạn không có quyền truy cập'
    });
  }
};
