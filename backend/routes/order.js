const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, admin, staff } = require('../middleware/auth');
const { orderValidator, mongoIdValidator, validate } = require('../utils/validators');

// All routes require authentication
router.use(protect);

// Staff/Admin routes - MUST come before /:id routes
// @route   GET /api/orders/admin/all
// @desc    Get all orders (staff/admin)
// @access  Private/Staff
router.get('/admin/all', staff, orderController.getAllOrders);

// @route   PUT /api/orders/admin/:id/status
// @desc    Update order status (staff/admin)
// @access  Private/Staff
router.put('/admin/:id/status', staff, mongoIdValidator, validate, orderController.updateOrderStatus);

// User routes
// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', orderValidator, validate, orderController.createOrder);

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/', orderController.getMyOrders);

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', mongoIdValidator, validate, orderController.getOrder);

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private
router.put('/:id/cancel', mongoIdValidator, validate, orderController.cancelOrder);

// @route   PUT /api/orders/:id/confirm-delivery
// @desc    User confirms order delivery
// @access  Private
router.put('/:id/confirm-delivery', mongoIdValidator, validate, orderController.confirmDelivery);

module.exports = router;
