/**
 * Middleware xử lý upload file
 * Sử dụng Multer để upload và validate file ảnh
 */

const multer = require('multer');
const path = require('path');

// Cấu hình nơi lưu trữ file
const storage = multer.diskStorage({
  // Thư mục lưu file upload
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  // Tạo tên file unique để tránh trùng lặp
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Bộ lọc file - chỉ cho phép upload ảnh
const fileFilter = (req, file, cb) => {
  // Các định dạng ảnh được phép
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Chỉ cho phép upload file ảnh (jpeg, jpg, png, gif, webp)'));
  }
};

// Khởi tạo multer với cấu hình
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Giới hạn 5MB mỗi file
  },
  fileFilter: fileFilter
});

// Upload 1 file
exports.single = (fieldName) => upload.single(fieldName);

// Upload nhiều file cùng field name
exports.multiple = (fieldName, maxCount = 5) => upload.array(fieldName, maxCount);

// Upload nhiều file với nhiều field name khác nhau
exports.fields = (fields) => upload.fields(fields);

/**
 * Middleware xử lý lỗi upload
 * Trả về message lỗi phù hợp cho từng loại lỗi
 */
exports.handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Lỗi từ Multer
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File quá lớn. Kích thước tối đa là 5MB'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Số lượng file vượt quá giới hạn'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  } else if (err) {
    // Lỗi khác (vd: file type không hợp lệ)
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  next();
};
