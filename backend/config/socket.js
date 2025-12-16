/**
 * Cấu hình Socket.io cho chat realtime
 * Xử lý kết nối WebSocket giữa client và server
 */

const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Conversation = require('../models/Conversation');

// Biến lưu trữ instance Socket.io
let io;

/**
 * Khởi tạo Socket.io server
 * @param {Object} server - HTTP server instance
 */
const initializeSocket = (server) => {
  // Tạo Socket.io server với cấu hình CORS
  io = socketIo(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Middleware xác thực - kiểm tra JWT token trước khi cho phép kết nối
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      // Từ chối kết nối nếu không có token
      if (!token) {
        return next(new Error('Authentication required'));
      }

      // Giải mã token và lấy thông tin user
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');

      // Kiểm tra user tồn tại và đang hoạt động
      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }

      // Gắn thông tin user vào socket để sử dụng sau
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  // Xử lý sự kiện khi có client kết nối
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.user._id})`);

    // Cho user vào room cá nhân để nhận tin nhắn riêng
    socket.join(`user:${socket.user._id}`);

    // Nếu là staff/admin, cho vào room staff để nhận thông báo chat mới
    if (socket.user.role === 'staff' || socket.user.role === 'admin') {
      socket.join('staff-room');
      console.log(`Staff ${socket.user.name} joined staff-room`);
    }

    // Sự kiện: User tham gia vào phòng chat của một conversation
    socket.on('join-conversation', async (conversationId) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (conversation) {
          // Kiểm tra quyền: là khách hàng của conversation hoặc là staff
          const isCustomer = conversation.customer.toString() === socket.user._id.toString();
          const isStaff = socket.user.role === 'staff' || socket.user.role === 'admin';

          if (isCustomer || isStaff) {
            socket.join(`conversation:${conversationId}`);
            console.log(`${socket.user.name} joined conversation:${conversationId}`);
          }
        }
      } catch (error) {
        console.error('Join conversation error:', error);
      }
    });

    // Sự kiện: User rời khỏi phòng chat
    socket.on('leave-conversation', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`${socket.user.name} left conversation:${conversationId}`);
    });

    // Sự kiện: Khách hàng gửi tin nhắn
    socket.on('customer-message', async (data) => {
      try {
        const { conversationId, message } = data;

        // Gửi tin nhắn đến phòng chat (cho staff đang trong phòng)
        socket.to(`conversation:${conversationId}`).emit('new-message', {
          conversationId,
          message
        });

        // Thông báo cho tất cả staff về tin nhắn mới
        io.to('staff-room').emit('conversation-updated', {
          conversationId,
          type: 'new-message'
        });
      } catch (error) {
        console.error('Customer message error:', error);
      }
    });

    // Sự kiện: Staff gửi tin nhắn
    socket.on('staff-message', async (data) => {
      try {
        const { conversationId, message } = data;

        // Gửi tin nhắn đến phòng chat (khách hàng sẽ nhận được)
        socket.to(`conversation:${conversationId}`).emit('new-message', {
          conversationId,
          message
        });
      } catch (error) {
        console.error('Staff message error:', error);
      }
    });

    // Sự kiện: Khách hàng yêu cầu nói chuyện với nhân viên
    socket.on('request-staff', async (conversationId) => {
      try {
        // Thông báo cho tất cả staff về conversation cần hỗ trợ
        io.to('staff-room').emit('new-waiting-conversation', {
          conversationId
        });
      } catch (error) {
        console.error('Request staff error:', error);
      }
    });

    // Sự kiện: Staff nhận hỗ trợ một conversation
    socket.on('accept-conversation', async (data) => {
      try {
        const { conversationId, staffName } = data;
        const conversation = await Conversation.findById(conversationId);

        if (conversation) {
          // Thông báo cho khách hàng biết staff đã tham gia
          io.to(`user:${conversation.customer}`).emit('staff-joined', {
            conversationId,
            staffName
          });

          // Thông báo cho staff khác biết conversation đã được nhận
          socket.to('staff-room').emit('conversation-taken', {
            conversationId
          });
        }
      } catch (error) {
        console.error('Accept conversation error:', error);
      }
    });

    // Sự kiện: Đóng conversation
    socket.on('close-conversation', async (conversationId) => {
      try {
        const conversation = await Conversation.findById(conversationId);

        if (conversation) {
          // Thông báo cho khách hàng
          io.to(`user:${conversation.customer}`).emit('conversation-closed', {
            conversationId
          });

          // Thông báo cho staff room
          io.to('staff-room').emit('conversation-updated', {
            conversationId,
            type: 'closed'
          });
        }
      } catch (error) {
        console.error('Close conversation error:', error);
      }
    });

    // Sự kiện: Hiển thị trạng thái đang gõ
    socket.on('typing', (data) => {
      const { conversationId, isTyping } = data;
      socket.to(`conversation:${conversationId}`).emit('user-typing', {
        conversationId,
        userId: socket.user._id,
        userName: socket.user.name,
        isTyping
      });
    });

    // Sự kiện: User ngắt kết nối
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name}`);
    });
  });

  console.log('Socket.io initialized');
  return io;
};

/**
 * Lấy instance Socket.io đã khởi tạo
 * Sử dụng trong các controller khi cần emit event
 */
const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = {
  initializeSocket,
  getIO
};
