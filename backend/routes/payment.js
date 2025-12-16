const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// @route   POST /api/payment/create-vnpay-url
// @desc    Create VNPay payment URL
// @access  Private
router.post('/create-vnpay-url', protect, paymentController.createPaymentUrl);

// @route   GET /api/payment/vnpay-return
// @desc    VNPay return URL (redirect from VNPay after payment)
// @access  Public
router.get('/vnpay-return', paymentController.vnpayReturn);

// @route   GET /api/payment/vnpay-ipn
// @desc    VNPay IPN (Instant Payment Notification - Webhook)
// @access  Public
router.get('/vnpay-ipn', paymentController.vnpayIPN);

// @route   GET /api/payment/check-status/:orderId
// @desc    Check payment status of an order
// @access  Private
router.get('/check-status/:orderId', protect, paymentController.checkPaymentStatus);

module.exports = router;
