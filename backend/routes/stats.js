const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { protect, staff } = require('../middleware/auth');

// All routes require staff access (staff or admin)
router.use(protect, staff);

// @route   GET /api/admin/stats/overview
// @desc    Get overview statistics
// @access  Private/Admin
router.get('/overview', statsController.getOverview);

// @route   GET /api/admin/stats/revenue
// @desc    Get revenue statistics
// @access  Private/Admin
router.get('/revenue', statsController.getRevenue);

// @route   GET /api/admin/stats/best-sellers
// @desc    Get best selling products
// @access  Private/Admin
router.get('/best-sellers', statsController.getBestSellers);

// @route   GET /api/admin/stats/orders-by-status
// @desc    Get orders count by status
// @access  Private/Admin
router.get('/orders-by-status', statsController.getOrdersByStatus);

// @route   GET /api/admin/stats/recent-orders
// @desc    Get recent orders
// @access  Private/Admin
router.get('/recent-orders', statsController.getRecentOrders);

// @route   GET /api/admin/stats/revenue-by-category
// @desc    Get revenue by category
// @access  Private/Admin
router.get('/revenue-by-category', statsController.getRevenueByCategory);

// @route   GET /api/admin/stats/revenue-by-brand
// @desc    Get revenue by brand
// @access  Private/Admin
router.get('/revenue-by-brand', statsController.getRevenueByBrand);

// @route   GET /api/admin/stats/alerts
// @desc    Get system alerts
// @access  Private/Admin
router.get('/alerts', statsController.getAlerts);

// @route   GET /api/admin/stats/customers
// @desc    Get customer statistics
// @access  Private/Admin
router.get('/customers', statsController.getCustomerStats);

// @route   GET /api/admin/stats/slow-products
// @desc    Get slow selling products
// @access  Private/Admin
router.get('/slow-products', statsController.getSlowProducts);

// @route   GET /api/admin/stats/vouchers
// @desc    Get voucher statistics
// @access  Private/Admin
router.get('/vouchers', statsController.getVoucherStats);

module.exports = router;
