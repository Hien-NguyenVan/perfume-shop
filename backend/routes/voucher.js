const express = require('express');
const router = express.Router();
const voucherController = require('../controllers/voucherController');
const { protect, admin, staff } = require('../middleware/auth');
const { voucherValidator, mongoIdValidator, validate } = require('../utils/validators');

// @route   GET /api/vouchers/public
// @desc    Get public vouchers for homepage/checkout
// @access  Public
router.get('/public', voucherController.getPublicVouchers);

// @route   GET /api/vouchers/check/:code
// @desc    Check voucher validity and get discount info
// @access  Private
router.get('/check/:code', protect, voucherController.checkVoucher);

// Staff/Admin routes - Staff can view, Admin can CRUD
// @route   GET /api/vouchers
// @desc    Get all vouchers (staff/admin)
// @access  Private/Staff
router.get('/', protect, staff, voucherController.getVouchers);

// @route   GET /api/vouchers/:id
// @desc    Get voucher by ID (staff/admin)
// @access  Private/Staff
router.get('/:id', protect, staff, mongoIdValidator, validate, voucherController.getVoucher);

// @route   POST /api/vouchers
// @desc    Create voucher (admin only)
// @access  Private/Admin
router.post('/', protect, admin, voucherValidator, validate, voucherController.createVoucher);

// @route   PUT /api/vouchers/:id
// @desc    Update voucher (admin only)
// @access  Private/Admin
router.put('/:id', protect, admin, mongoIdValidator, validate, voucherController.updateVoucher);

// @route   DELETE /api/vouchers/:id
// @desc    Delete voucher (admin only)
// @access  Private/Admin
router.delete('/:id', protect, admin, mongoIdValidator, validate, voucherController.deleteVoucher);

module.exports = router;
