const Conversation = require('../models/Conversation');
const { findAnswer, welcomeMessage, fallbackMessage } = require('../data/faqData');

// @desc    Get or create conversation for customer
// @route   GET /api/chat/conversation
// @access  Private (Customer)
exports.getOrCreateConversation = async (req, res) => {
  try {
    let conversation = await Conversation.findOne({
      customer: req.user._id,
      status: { $ne: 'closed' }
    }).populate('assignedStaff', 'name avatar');

    if (!conversation) {
      // Create new conversation with welcome message
      conversation = await Conversation.create({
        customer: req.user._id,
        status: 'bot',
        messages: [{
          sender: null,
          senderType: 'bot',
          content: welcomeMessage,
          read: true
        }]
      });
    }

    res.json({
      success: true,
      conversation
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Send message (customer)
// @route   POST /api/chat/send
// @access  Private (Customer)
exports.sendMessage = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nội dung tin nhắn không được trống'
      });
    }

    let conversation = await Conversation.findOne({
      customer: req.user._id,
      status: { $ne: 'closed' }
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cuộc hội thoại'
      });
    }

    // Add customer message
    const customerMessage = {
      sender: req.user._id,
      senderType: 'customer',
      content: content.trim(),
      read: false
    };
    conversation.messages.push(customerMessage);

    // If in bot mode, check for answer
    let botResponse = null;
    if (conversation.status === 'bot') {
      const result = findAnswer(content);

      if (result.found) {
        botResponse = {
          sender: null,
          senderType: 'bot',
          content: result.answer,
          read: true
        };
      } else {
        botResponse = {
          sender: null,
          senderType: 'bot',
          content: fallbackMessage,
          read: true
        };
      }
      conversation.messages.push(botResponse);
    } else if (conversation.status === 'active' || conversation.status === 'waiting') {
      // Increase unread count for staff
      conversation.unreadCount.staff += 1;
    }

    await conversation.save();

    res.json({
      success: true,
      customerMessage,
      botResponse
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Request to chat with staff
// @route   POST /api/chat/request-staff
// @access  Private (Customer)
exports.requestStaff = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      customer: req.user._id,
      status: { $ne: 'closed' }
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cuộc hội thoại'
      });
    }

    if (conversation.status !== 'bot') {
      return res.status(400).json({
        success: false,
        message: 'Yêu cầu không hợp lệ'
      });
    }

    // Update status to waiting
    conversation.status = 'waiting';

    // Add system message
    conversation.messages.push({
      sender: null,
      senderType: 'bot',
      content: 'Bạn đã yêu cầu chat với nhân viên. Vui lòng đợi trong giây lát...',
      read: true
    });

    await conversation.save();

    res.json({
      success: true,
      message: 'Đã gửi yêu cầu. Nhân viên sẽ sớm liên hệ với bạn.',
      conversation
    });
  } catch (error) {
    console.error('Request staff error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Close conversation (customer)
// @route   POST /api/chat/close
// @access  Private (Customer)
exports.closeConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      customer: req.user._id,
      status: { $ne: 'closed' }
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cuộc hội thoại'
      });
    }

    conversation.status = 'closed';
    conversation.messages.push({
      sender: null,
      senderType: 'bot',
      content: 'Cuộc hội thoại đã kết thúc. Cảm ơn bạn đã sử dụng dịch vụ!',
      read: true
    });

    await conversation.save();

    res.json({
      success: true,
      message: 'Đã đóng cuộc hội thoại'
    });
  } catch (error) {
    console.error('Close conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Mark messages as read (customer)
// @route   POST /api/chat/mark-read
// @access  Private (Customer)
exports.markAsRead = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      customer: req.user._id,
      status: { $ne: 'closed' }
    });

    if (conversation) {
      conversation.unreadCount.customer = 0;
      // Mark all staff/bot messages as read
      conversation.messages.forEach(msg => {
        if (msg.senderType !== 'customer') {
          msg.read = true;
        }
      });
      await conversation.save();
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// =============================================
// STAFF/ADMIN ENDPOINTS
// =============================================

// @desc    Get all conversations (staff)
// @route   GET /api/chat/admin/conversations
// @access  Private (Staff/Admin)
exports.getAllConversations = async (req, res) => {
  try {
    const { status } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    } else {
      // By default, show non-closed conversations
      query.status = { $ne: 'closed' };
    }

    const conversations = await Conversation.find(query)
      .populate('customer', 'name email avatar')
      .populate('assignedStaff', 'name avatar')
      .sort({ lastMessageAt: -1 });

    res.json({
      success: true,
      conversations
    });
  } catch (error) {
    console.error('Get all conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Get single conversation (staff)
// @route   GET /api/chat/admin/conversations/:id
// @access  Private (Staff/Admin)
exports.getConversationById = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id)
      .populate('customer', 'name email avatar phone')
      .populate('assignedStaff', 'name avatar');

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cuộc hội thoại'
      });
    }

    res.json({
      success: true,
      conversation
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Accept/Take conversation (staff)
// @route   POST /api/chat/admin/conversations/:id/accept
// @access  Private (Staff/Admin)
exports.acceptConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cuộc hội thoại'
      });
    }

    if (conversation.status === 'active' && conversation.assignedStaff) {
      return res.status(400).json({
        success: false,
        message: 'Cuộc hội thoại đã được nhân viên khác xử lý'
      });
    }

    conversation.status = 'active';
    conversation.assignedStaff = req.user._id;

    // Add system message
    conversation.messages.push({
      sender: null,
      senderType: 'bot',
      content: `Nhân viên ${req.user.name} đã tham gia hỗ trợ bạn.`,
      read: false
    });
    conversation.unreadCount.customer += 1;

    await conversation.save();

    const populated = await Conversation.findById(conversation._id)
      .populate('customer', 'name email avatar')
      .populate('assignedStaff', 'name avatar');

    res.json({
      success: true,
      message: 'Đã nhận xử lý cuộc hội thoại',
      conversation: populated
    });
  } catch (error) {
    console.error('Accept conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Send message (staff)
// @route   POST /api/chat/admin/conversations/:id/send
// @access  Private (Staff/Admin)
exports.staffSendMessage = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nội dung tin nhắn không được trống'
      });
    }

    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cuộc hội thoại'
      });
    }

    if (conversation.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Cuộc hội thoại chưa được nhận xử lý'
      });
    }

    // Add staff message
    const staffMessage = {
      sender: req.user._id,
      senderType: 'staff',
      content: content.trim(),
      read: false
    };
    conversation.messages.push(staffMessage);
    conversation.unreadCount.customer += 1;

    await conversation.save();

    res.json({
      success: true,
      message: staffMessage
    });
  } catch (error) {
    console.error('Staff send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Close conversation (staff)
// @route   POST /api/chat/admin/conversations/:id/close
// @access  Private (Staff/Admin)
exports.staffCloseConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cuộc hội thoại'
      });
    }

    conversation.status = 'closed';
    conversation.messages.push({
      sender: null,
      senderType: 'bot',
      content: 'Nhân viên đã kết thúc cuộc hội thoại. Cảm ơn bạn đã sử dụng dịch vụ!',
      read: false
    });
    conversation.unreadCount.customer += 1;

    await conversation.save();

    res.json({
      success: true,
      message: 'Đã đóng cuộc hội thoại'
    });
  } catch (error) {
    console.error('Staff close conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server'
    });
  }
};

// @desc    Mark messages as read (staff)
// @route   POST /api/chat/admin/conversations/:id/mark-read
// @access  Private (Staff/Admin)
exports.staffMarkAsRead = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (conversation) {
      conversation.unreadCount.staff = 0;
      // Mark all customer messages as read
      conversation.messages.forEach(msg => {
        if (msg.senderType === 'customer') {
          msg.read = true;
        }
      });
      await conversation.save();
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// @desc    Get waiting conversations count
// @route   GET /api/chat/admin/waiting-count
// @access  Private (Staff/Admin)
exports.getWaitingCount = async (req, res) => {
  try {
    const count = await Conversation.countDocuments({ status: 'waiting' });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};
