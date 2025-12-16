const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, admin } = require('../middleware/auth');
const { mongoIdValidator, paginationValidator, validate } = require('../utils/validators');

// All routes require admin access
router.use(protect, admin);

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/', paginationValidator, validate, userController.getUsers);

// @route   GET /api/admin/users/:id
// @desc    Get user by ID
// @access  Private/Admin
router.get('/:id', mongoIdValidator, validate, userController.getUser);

// @route   PUT /api/admin/users/:id
// @desc    Update user (toggle active status)
// @access  Private/Admin
router.put('/:id', mongoIdValidator, validate, userController.updateUser);

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Private/Admin
router.delete('/:id', mongoIdValidator, validate, userController.deleteUser);

module.exports = router;
