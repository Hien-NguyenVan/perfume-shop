const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, admin, staff } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { productValidator, mongoIdValidator, paginationValidator, validate } = require('../utils/validators');

// @route   GET /api/products
// @desc    Get all products with filtering, sorting, pagination
// @access  Public
router.get('/', paginationValidator, validate, productController.getProducts);

// @route   GET /api/products/brands
// @desc    Get all distinct brands
// @access  Public
router.get('/brands', productController.getBrands);

// @route   GET /api/products/search
// @desc    Search products
// @access  Public
router.get('/search', productController.searchProducts);

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', productController.getFeaturedProducts);

// @route   GET /api/products/best-sellers
// @desc    Get best selling products
// @access  Public
router.get('/best-sellers', productController.getBestSellers);

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', mongoIdValidator, validate, productController.getProduct);

// @route   POST /api/products
// @desc    Create product
// @access  Private/Staff
router.post(
  '/',
  protect,
  staff,
  upload.multiple('images', 5),
  productValidator,
  validate,
  productController.createProduct
);

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private/Staff
router.put(
  '/:id',
  protect,
  staff,
  upload.multiple('images', 5),
  mongoIdValidator,
  validate,
  productController.updateProduct
);

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private/Admin
router.delete(
  '/:id',
  protect,
  admin,
  mongoIdValidator,
  validate,
  productController.deleteProduct
);

module.exports = router;
