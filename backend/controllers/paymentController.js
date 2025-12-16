const crypto = require('crypto');
const querystring = require('qs');
const moment = require('moment');
const Order = require('../models/Order');
const vnpayConfig = require('../config/vnpay');

// Helper function to sort object
const sortObject = (obj) => {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach((key) => {
    sorted[key] = encodeURIComponent(obj[key]).replace(/%20/g, '+');
  });
  return sorted;
};

// @desc    Create VNPay payment URL
// @route   POST /api/payment/create-vnpay-url
// @access  Private
exports.createPaymentUrl = async (req, res) => {
  try {
    const { orderId } = req.body;

    // Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Khong tim thay don hang'
      });
    }

    // Check if order belongs to user
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Ban khong co quyen thanh toan don hang nay'
      });
    }

    // Check if already paid
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Don hang da duoc thanh toan'
      });
    }

    // Get IP address
    let ipAddr = req.headers['x-forwarded-for'] ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      req.connection.socket.remoteAddress;

    // Handle IPv6 localhost
    if (ipAddr === '::1' || ipAddr === '::ffff:127.0.0.1') {
      ipAddr = '127.0.0.1';
    }

    // Create date
    const createDate = moment().format('YYYYMMDDHHmmss');
    const txnRef = `${order.orderCode}_${createDate}`;

    // VNPay params
    let vnp_Params = {
      vnp_Version: vnpayConfig.vnp_Version,
      vnp_Command: vnpayConfig.vnp_Command,
      vnp_TmnCode: vnpayConfig.vnp_TmnCode,
      vnp_Locale: vnpayConfig.vnp_Locale,
      vnp_CurrCode: vnpayConfig.vnp_CurrCode,
      vnp_TxnRef: txnRef,
      vnp_OrderInfo: `Thanh toan don hang ${order.orderCode}`,
      vnp_OrderType: 'other',
      vnp_Amount: Math.round(order.total * 100), // VNPay requires amount * 100
      vnp_ReturnUrl: vnpayConfig.vnp_ReturnUrl,
      vnp_IpAddr: ipAddr,
      vnp_CreateDate: createDate
    };

    // Sort params
    vnp_Params = sortObject(vnp_Params);

    // Create signature
    const signData = querystring.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac('sha512', vnpayConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
    vnp_Params['vnp_SecureHash'] = signed;

    // Create payment URL
    const paymentUrl = `${vnpayConfig.vnp_Url}?${querystring.stringify(vnp_Params, { encode: false })}`;

    // Update order with txnRef
    order.vnpayTxnRef = txnRef;
    await order.save();

    res.json({
      success: true,
      paymentUrl
    });
  } catch (error) {
    console.error('Create payment URL error:', error);
    res.status(500).json({
      success: false,
      message: 'Loi tao URL thanh toan'
    });
  }
};

// @desc    VNPay Return URL - Handle redirect from VNPay
// @route   GET /api/payment/vnpay-return
// @access  Public
exports.vnpayReturn = async (req, res) => {
  try {
    let vnp_Params = req.query;
    const secureHash = vnp_Params['vnp_SecureHash'];

    // Remove hash params for verification
    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    // Sort params
    vnp_Params = sortObject(vnp_Params);

    // Verify signature
    const signData = querystring.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac('sha512', vnpayConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    if (secureHash !== signed) {
      // Invalid signature
      return res.redirect(`${frontendUrl}/payment-result?status=error&message=Invalid signature`);
    }

    // Get payment info
    const vnp_ResponseCode = vnp_Params['vnp_ResponseCode'];
    const vnp_TxnRef = vnp_Params['vnp_TxnRef'];
    const vnp_Amount = parseInt(vnp_Params['vnp_Amount']) / 100;
    const vnp_TransactionNo = vnp_Params['vnp_TransactionNo'];

    // Extract orderCode from txnRef (format: orderCode_timestamp)
    const orderCode = vnp_TxnRef.split('_')[0];

    // Find order
    const order = await Order.findOne({ orderCode });

    if (!order) {
      return res.redirect(`${frontendUrl}/payment-result?status=error&message=Order not found`);
    }

    if (vnp_ResponseCode === '00') {
      // Payment successful
      order.paymentStatus = 'paid';
      order.vnpayTransactionNo = vnp_TransactionNo;
      order.paidAt = new Date();
      await order.save();

      return res.redirect(
        `${frontendUrl}/payment-result?status=success&orderCode=${orderCode}&amount=${vnp_Amount}&transactionNo=${vnp_TransactionNo}`
      );
    } else {
      // Payment failed
      const errorMessages = {
        '07': 'Giao dich bi nghi ngo gian lan',
        '09': 'The/Tai khoan chua dang ky dich vu InternetBanking',
        '10': 'Xac thuc thong tin the qua 3 lan',
        '11': 'Da het han cho thanh toan',
        '12': 'The/Tai khoan bi khoa',
        '13': 'Sai mat khau xac thuc giao dich (OTP)',
        '24': 'Khach hang huy giao dich',
        '51': 'Tai khoan khong du so du',
        '65': 'Tai khoan da vuot qua han muc giao dich trong ngay',
        '75': 'Ngan hang thanh toan dang bao tri',
        '79': 'Nhap sai mat khau qua so lan quy dinh',
        '99': 'Cac loi khac'
      };

      const errorMessage = errorMessages[vnp_ResponseCode] || 'Thanh toan that bai';

      return res.redirect(
        `${frontendUrl}/payment-result?status=failed&orderCode=${orderCode}&message=${encodeURIComponent(errorMessage)}`
      );
    }
  } catch (error) {
    console.error('VNPay return error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    return res.redirect(`${frontendUrl}/payment-result?status=error&message=Server error`);
  }
};

// @desc    VNPay IPN - Instant Payment Notification (Webhook)
// @route   GET /api/payment/vnpay-ipn
// @access  Public (called by VNPay server)
exports.vnpayIPN = async (req, res) => {
  try {
    let vnp_Params = req.query;
    const secureHash = vnp_Params['vnp_SecureHash'];

    // Remove hash params
    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    // Sort params
    vnp_Params = sortObject(vnp_Params);

    // Verify signature
    const signData = querystring.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac('sha512', vnpayConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    if (secureHash !== signed) {
      return res.json({ RspCode: '97', Message: 'Invalid signature' });
    }

    // Get payment info
    const vnp_ResponseCode = vnp_Params['vnp_ResponseCode'];
    const vnp_TxnRef = vnp_Params['vnp_TxnRef'];
    const vnp_Amount = parseInt(vnp_Params['vnp_Amount']) / 100;
    const vnp_TransactionNo = vnp_Params['vnp_TransactionNo'];

    // Extract orderCode
    const orderCode = vnp_TxnRef.split('_')[0];

    // Find order
    const order = await Order.findOne({ orderCode });

    if (!order) {
      return res.json({ RspCode: '01', Message: 'Order not found' });
    }

    // Check amount
    if (order.total !== vnp_Amount) {
      return res.json({ RspCode: '04', Message: 'Invalid amount' });
    }

    // Check if already processed
    if (order.paymentStatus === 'paid') {
      return res.json({ RspCode: '02', Message: 'Order already confirmed' });
    }

    if (vnp_ResponseCode === '00') {
      // Payment successful
      order.paymentStatus = 'paid';
      order.vnpayTransactionNo = vnp_TransactionNo;
      order.paidAt = new Date();
      await order.save();

      return res.json({ RspCode: '00', Message: 'Confirm Success' });
    } else {
      // Payment failed
      return res.json({ RspCode: '00', Message: 'Confirm Success' });
    }
  } catch (error) {
    console.error('VNPay IPN error:', error);
    return res.json({ RspCode: '99', Message: 'Unknown error' });
  }
};

// @desc    Check payment status
// @route   GET /api/payment/check-status/:orderId
// @access  Private
exports.checkPaymentStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Khong tim thay don hang'
      });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Khong co quyen xem don hang nay'
      });
    }

    res.json({
      success: true,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      paidAt: order.paidAt
    });
  } catch (error) {
    console.error('Check payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Loi server'
    });
  }
};
