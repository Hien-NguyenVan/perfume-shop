/**
 * Socket Service - Quản lý kết nối WebSocket
 * Sử dụng Socket.io cho real-time communication (chat)
 */

import { io } from 'socket.io-client'
import { ref } from 'vue'

// Reactive references để theo dõi trạng thái socket
const socket = ref(null)           // Instance của socket connection
const isConnected = ref(false)     // Trạng thái kết nối

// URL của socket server (lấy từ env hoặc mặc định localhost)
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/**
 * Khởi tạo kết nối socket
 * @param {string} token - JWT token để xác thực
 * @returns {Socket} - Socket instance
 */
export const initSocket = (token) => {
  // Nếu đã kết nối, trả về socket hiện tại
  if (socket.value?.connected) {
    return socket.value
  }

  // Tạo kết nối mới với authentication
  socket.value = io(SOCKET_URL, {
    auth: { token },                           // Gửi token để xác thực
    transports: ['websocket', 'polling']       // Ưu tiên websocket, fallback polling
  })

  // Xử lý sự kiện kết nối thành công
  socket.value.on('connect', () => {
    console.log('Socket connected')
    isConnected.value = true
  })

  // Xử lý sự kiện ngắt kết nối
  socket.value.on('disconnect', () => {
    console.log('Socket disconnected')
    isConnected.value = false
  })

  // Xử lý lỗi kết nối
  socket.value.on('connect_error', (error) => {
    console.error('Socket connection error:', error.message)
    isConnected.value = false
  })

  return socket.value
}

/**
 * Ngắt kết nối socket
 */
export const disconnectSocket = () => {
  if (socket.value) {
    socket.value.disconnect()
    socket.value = null
    isConnected.value = false
  }
}

/**
 * Lấy socket instance hiện tại
 * @returns {Socket|null}
 */
export const getSocket = () => socket.value

/**
 * Composable hook để sử dụng socket trong components
 * @returns {Object} - { socket, isConnected, initSocket, disconnectSocket, getSocket }
 */
export const useSocket = () => {
  return {
    socket,
    isConnected,
    initSocket,
    disconnectSocket,
    getSocket
  }
}
