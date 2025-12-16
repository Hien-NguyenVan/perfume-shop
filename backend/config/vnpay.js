/**
 * Cấu hình cổng thanh toán VNPay
 * Chứa các thông số cần thiết để tích hợp với VNPay sandbox/production
 */

// Kiểm tra các biến môi trường bắt buộc
const requiredEnvVars = ['VNPAY_TMN_CODE', 'VNPAY_HASH_SECRET', 'VNPAY_RETURN_URL'];
const missingVars = requiredEnvVars.filter(v => !process.env[v]);

if (missingVars.length > 0) {
  console.warn(`[VNPay] Chưa cấu hình: ${missingVars.join(', ')} trong file .env`);
}

const vnpayConfig = {
  // URL cổng thanh toán VNPay (sandbox để test, đổi sang production khi go-live)
  vnp_Url: process.env.VNPAY_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',

  // URL API để query trạng thái giao dịch
  vnp_Api: 'https://sandbox.vnpayment.vn/merchant_webapi/api/transaction',

  // Mã website của merchant trên hệ thống VNPay
  vnp_TmnCode: process.env.VNPAY_TMN_CODE,

  // Chuỗi bí mật dùng để tạo checksum xác thực
  vnp_HashSecret: process.env.VNPAY_HASH_SECRET,

  // URL frontend nhận kết quả trả về sau khi thanh toán
  vnp_ReturnUrl: process.env.VNPAY_RETURN_URL,

  // Phiên bản API VNPay
  vnp_Version: '2.1.0',

  // Loại giao dịch: 'pay' = thanh toán
  vnp_Command: 'pay',

  // Đơn vị tiền tệ: VND
  vnp_CurrCode: 'VND',

  // Ngôn ngữ hiển thị: 'vn' hoặc 'en'
  vnp_Locale: 'vn'
};

module.exports = vnpayConfig;
