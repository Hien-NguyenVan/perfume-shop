const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect, staff } = require('../middleware/auth');

// =============================================
// CUSTOMER ROUTES
// =============================================

// @route   GET /api/chat/conversation
// @desc    Get or create conversation for customer
router.get('/conversation', protect, chatController.getOrCreateConversation);

// @route   POST /api/chat/send
// @desc    Send message (customer)
router.post('/send', protect, chatController.sendMessage);

// @route   POST /api/chat/request-staff
// @desc    Request to chat with staff
router.post('/request-staff', protect, chatController.requestStaff);

// @route   POST /api/chat/close
// @desc    Close conversation (customer)
router.post('/close', protect, chatController.closeConversation);

// @route   POST /api/chat/mark-read
// @desc    Mark messages as read (customer)
router.post('/mark-read', protect, chatController.markAsRead);

// =============================================
// STAFF/ADMIN ROUTES
// =============================================

// @route   GET /api/chat/admin/conversations
// @desc    Get all conversations
router.get('/admin/conversations', protect, staff, chatController.getAllConversations);

// @route   GET /api/chat/admin/conversations/:id
// @desc    Get single conversation
router.get('/admin/conversations/:id', protect, staff, chatController.getConversationById);

// @route   POST /api/chat/admin/conversations/:id/accept
// @desc    Accept/Take conversation
router.post('/admin/conversations/:id/accept', protect, staff, chatController.acceptConversation);

// @route   POST /api/chat/admin/conversations/:id/send
// @desc    Send message (staff)
router.post('/admin/conversations/:id/send', protect, staff, chatController.staffSendMessage);

// @route   POST /api/chat/admin/conversations/:id/close
// @desc    Close conversation (staff)
router.post('/admin/conversations/:id/close', protect, staff, chatController.staffCloseConversation);

// @route   POST /api/chat/admin/conversations/:id/mark-read
// @desc    Mark messages as read (staff)
router.post('/admin/conversations/:id/mark-read', protect, staff, chatController.staffMarkAsRead);

// @route   GET /api/chat/admin/waiting-count
// @desc    Get waiting conversations count
router.get('/admin/waiting-count', protect, staff, chatController.getWaitingCount);

module.exports = router;
