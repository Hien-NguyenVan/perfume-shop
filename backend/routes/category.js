const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { protect, admin, staff } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { categoryValidator, mongoIdValidator, validate } = require('../utils/validators');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', categoryController.getCategories);

// @route   GET /api/categories/:id
// @desc    Get single category
// @access  Public
router.get('/:id', mongoIdValidator, validate, categoryController.getCategory);

// @route   POST /api/categories
// @desc    Create category
// @access  Private/Staff
router.post(
  '/',
  protect,
  staff,
  upload.single('image'),
  categoryValidator,
  validate,
  categoryController.createCategory
);

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private/Staff
router.put(
  '/:id',
  protect,
  staff,
  upload.single('image'),
  mongoIdValidator,
  validate,
  categoryController.updateCategory
);

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private/Admin
router.delete(
  '/:id',
  protect,
  admin,
  mongoIdValidator,
  validate,
  categoryController.deleteCategory
);

module.exports = router;
