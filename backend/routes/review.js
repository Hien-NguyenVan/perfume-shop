const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { reviewValidator, mongoIdValidator, validate } = require('../utils/validators');

// @route   GET /api/reviews/order/:orderId/reviewable
// @desc    Get reviewable products from an order
// @access  Private
router.get('/order/:orderId/reviewable', protect, reviewController.getReviewableProducts);

// @route   GET /api/reviews/product/:productId
// @desc    Get reviews for a product
// @access  Public
router.get('/product/:productId', reviewController.getProductReviews);

// @route   POST /api/reviews/product/:productId
// @desc    Create review for a product
// @access  Private
router.post(
  '/product/:productId',
  protect,
  upload.multiple('images', 3),
  reviewValidator,
  validate,
  reviewController.createReview
);

// @route   PUT /api/reviews/:id
// @desc    Update review
// @access  Private
router.put(
  '/:id',
  protect,
  upload.multiple('images', 3),
  mongoIdValidator,
  validate,
  reviewController.updateReview
);

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Private
router.delete(
  '/:id',
  protect,
  mongoIdValidator,
  validate,
  reviewController.deleteReview
);

module.exports = router;
