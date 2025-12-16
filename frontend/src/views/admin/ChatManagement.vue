<!--
  ChatManagement.vue - Trang quản lý chat hỗ trợ khách hàng
  Hiển thị danh sách cuộc hội thoại, nhận và trả lời tin nhắn realtime
  Sử dụng Socket.io để giao tiếp realtime với khách hàng
-->
<template>
  <div class="chat-management">
    <div class="page-header">
      <h1>Quản lý Chat</h1>
      <div class="header-stats">
        <span class="stat waiting" v-if="waitingCount > 0">
          {{ waitingCount }} đang chờ
        </span>
      </div>
    </div>

    <div class="chat-container">
      <!-- Conversation List -->
      <div class="conversation-list">
        <div class="list-header">
          <h3>Cuộc hội thoại</h3>
          <select v-model="statusFilter" @change="loadConversations">
            <option value="">Tất cả</option>
            <option value="waiting">Đang chờ</option>
            <option value="active">Đang xử lý</option>
            <option value="closed">Đã đóng</option>
          </select>
        </div>

        <div class="list-content">
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
          </div>

          <div v-else-if="conversations.length === 0" class="empty-state">
            Không có cuộc hội thoại nào
          </div>

          <div
            v-else
            v-for="conv in conversations"
            :key="conv._id"
            class="conversation-item"
            :class="{
              active: selectedConversation?._id === conv._id,
              waiting: conv.status === 'waiting',
              unread: conv.unreadCount?.staff > 0
            }"
            @click="selectConversation(conv)"
          >
            <div class="conv-avatar">
              <img
                v-if="conv.customer?.avatar"
                :src="conv.customer.avatar"
                :alt="conv.customer.name"
              />
              <span v-else>{{ getInitials(conv.customer?.name) }}</span>
            </div>
            <div class="conv-info">
              <div class="conv-name">
                {{ conv.customer?.name || 'Khách hàng' }}
                <span v-if="conv.unreadCount?.staff > 0" class="unread-badge">
                  {{ conv.unreadCount.staff }}
                </span>
              </div>
              <div class="conv-preview">
                {{ getLastMessage(conv) }}
              </div>
            </div>
            <div class="conv-meta">
              <span class="conv-time">{{ formatTime(conv.lastMessageAt) }}</span>
              <span class="conv-status" :class="conv.status">
                {{ getStatusText(conv.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Chat Area -->
      <div class="chat-area">
        <template v-if="selectedConversation">
          <!-- Chat Header -->
          <div class="chat-header">
            <div class="customer-info">
              <div class="customer-avatar">
                <img
                  v-if="selectedConversation.customer?.avatar"
                  :src="selectedConversation.customer.avatar"
                  :alt="selectedConversation.customer.name"
                />
                <span v-else>{{ getInitials(selectedConversation.customer?.name) }}</span>
              </div>
              <div class="customer-details">
                <h4>{{ selectedConversation.customer?.name }}</h4>
                <span>{{ selectedConversation.customer?.email }}</span>
              </div>
            </div>
            <div class="chat-actions">
              <button
                v-if="selectedConversation.status === 'waiting'"
                @click="acceptConversation"
                class="btn btn-primary"
              >
                Nhận xử lý
              </button>
              <button
                v-if="selectedConversation.status === 'active'"
                @click="closeConversation"
                class="btn btn-secondary"
              >
                Đóng hội thoại
              </button>
            </div>
          </div>

          <!-- Messages -->
          <div class="chat-messages" ref="messagesContainer">
            <div
              v-for="(msg, index) in selectedConversation.messages"
              :key="index"
              class="message"
              :class="getMessageClass(msg)"
            >
              <div class="message-content">{{ msg.content }}</div>
              <div class="message-time">{{ formatMessageTime(msg.createdAt) }}</div>
            </div>

            <!-- Typing indicator -->
            <div v-if="customerTyping" class="message customer typing-indicator">
              <div class="message-content">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
              </div>
            </div>
          </div>

          <!-- Input -->
          <div class="chat-input" v-if="selectedConversation.status === 'active'">
            <input
              v-model="newMessage"
              type="text"
              placeholder="Nhập tin nhắn..."
              @keyup.enter="sendMessage"
              @input="handleTyping"
            />
            <button @click="sendMessage" :disabled="!newMessage.trim()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>

          <!-- Status messages -->
          <div v-else-if="selectedConversation.status === 'waiting'" class="chat-status-message">
            Click "Nhận xử lý" để bắt đầu trò chuyện với khách hàng
          </div>
          <div v-else-if="selectedConversation.status === 'closed'" class="chat-status-message">
            Cuộc hội thoại đã kết thúc
          </div>
        </template>

        <div v-else class="no-selection">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <p>Chọn một cuộc hội thoại để bắt đầu</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Script xử lý logic quản lý chat
 * - Kết nối Socket.io để nhận/gửi tin nhắn realtime
 * - Hiển thị danh sách cuộc hội thoại theo trạng thái (chờ, đang xử lý, đã đóng)
 * - Nhận xử lý cuộc hội thoại, gửi tin nhắn, đóng hội thoại
 * - Hiển thị trạng thái typing và đếm tin nhắn chưa đọc
 */
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { chatAPI } from '@/services/api'
import { initSocket, disconnectSocket, getSocket } from '@/services/socket'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const loading = ref(false)
const conversations = ref([])
const selectedConversation = ref(null)
const newMessage = ref('')
const statusFilter = ref('')
const waitingCount = ref(0)
const customerTyping = ref(false)
const messagesContainer = ref(null)
const typingTimeout = ref(null)

const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

const getLastMessage = (conv) => {
  if (!conv.messages || conv.messages.length === 0) return ''
  const lastMsg = conv.messages[conv.messages.length - 1]
  return lastMsg.content.substring(0, 50) + (lastMsg.content.length > 50 ? '...' : '')
}

const getStatusText = (status) => {
  const statusMap = {
    bot: 'Bot',
    waiting: 'Chờ',
    active: 'Đang xử lý',
    closed: 'Đã đóng'
  }
  return statusMap[status] || status
}

const formatTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const now = new Date()
  const diff = now - d

  if (diff < 60000) return 'Vừa xong'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} phút`
  if (diff < 86400000) return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString('vi-VN')
}

const formatMessageTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

const getMessageClass = (msg) => {
  return {
    customer: msg.senderType === 'customer',
    bot: msg.senderType === 'bot',
    staff: msg.senderType === 'staff'
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const loadConversations = async () => {
  loading.value = true
  try {
    const params = {}
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    const response = await chatAPI.getAllConversations(params)
    conversations.value = response.conversations
  } catch (error) {
    console.error('Load conversations error:', error)
  } finally {
    loading.value = false
  }
}

const loadWaitingCount = async () => {
  try {
    const response = await chatAPI.getWaitingCount()
    waitingCount.value = response.count
  } catch (error) {
    console.error('Load waiting count error:', error)
  }
}

const selectConversation = async (conv) => {
  try {
    const response = await chatAPI.getConversationById(conv._id)
    selectedConversation.value = response.conversation

    // Join socket room
    const socket = getSocket()
    if (socket) {
      socket.emit('join-conversation', conv._id)
    }

    // Mark as read
    if (conv.unreadCount?.staff > 0) {
      await chatAPI.staffMarkAsRead(conv._id)
      conv.unreadCount.staff = 0
    }

    scrollToBottom()
  } catch (error) {
    console.error('Select conversation error:', error)
  }
}

const acceptConversation = async () => {
  if (!selectedConversation.value) return

  try {
    const response = await chatAPI.acceptConversation(selectedConversation.value._id)
    selectedConversation.value = response.conversation

    // Notify via socket
    const socket = getSocket()
    if (socket) {
      socket.emit('accept-conversation', {
        conversationId: selectedConversation.value._id,
        staffName: authStore.user?.name
      })
    }

    // Update list
    const index = conversations.value.findIndex(c => c._id === selectedConversation.value._id)
    if (index !== -1) {
      conversations.value[index] = response.conversation
    }

    loadWaitingCount()
    scrollToBottom()
  } catch (error) {
    console.error('Accept conversation error:', error)
  }
}

const sendMessage = async () => {
  if (!newMessage.value.trim() || !selectedConversation.value) return

  const content = newMessage.value.trim()
  newMessage.value = ''

  try {
    const response = await chatAPI.staffSendMessage(selectedConversation.value._id, { content })

    // Add message to conversation
    selectedConversation.value.messages.push(response.message)

    // Emit via socket
    const socket = getSocket()
    if (socket) {
      socket.emit('staff-message', {
        conversationId: selectedConversation.value._id,
        message: response.message
      })
    }

    scrollToBottom()
  } catch (error) {
    console.error('Send message error:', error)
  }
}

const closeConversation = async () => {
  if (!selectedConversation.value) return

  try {
    await chatAPI.staffCloseConversation(selectedConversation.value._id)
    selectedConversation.value.status = 'closed'

    // Notify via socket
    const socket = getSocket()
    if (socket) {
      socket.emit('close-conversation', selectedConversation.value._id)
    }

    // Update list
    const index = conversations.value.findIndex(c => c._id === selectedConversation.value._id)
    if (index !== -1) {
      conversations.value[index].status = 'closed'
    }
  } catch (error) {
    console.error('Close conversation error:', error)
  }
}

const handleTyping = () => {
  const socket = getSocket()
  if (socket && selectedConversation.value) {
    socket.emit('typing', {
      conversationId: selectedConversation.value._id,
      isTyping: true
    })

    if (typingTimeout.value) {
      clearTimeout(typingTimeout.value)
    }

    typingTimeout.value = setTimeout(() => {
      socket.emit('typing', {
        conversationId: selectedConversation.value._id,
        isTyping: false
      })
    }, 1000)
  }
}

// Socket event handlers
const setupSocketListeners = () => {
  const socket = getSocket()
  if (!socket) return

  socket.on('new-message', (data) => {
    // Update selected conversation
    if (selectedConversation.value && data.conversationId === selectedConversation.value._id) {
      selectedConversation.value.messages.push(data.message)
      chatAPI.staffMarkAsRead(selectedConversation.value._id)
      scrollToBottom()
    }

    // Update conversation list
    const conv = conversations.value.find(c => c._id === data.conversationId)
    if (conv) {
      conv.lastMessageAt = new Date()
      if (selectedConversation.value?._id !== data.conversationId) {
        conv.unreadCount = conv.unreadCount || { staff: 0 }
        conv.unreadCount.staff++
      }
    }
  })

  socket.on('new-waiting-conversation', async () => {
    await loadConversations()
    await loadWaitingCount()
  })

  socket.on('conversation-taken', (data) => {
    const conv = conversations.value.find(c => c._id === data.conversationId)
    if (conv) {
      conv.status = 'active'
    }
    loadWaitingCount()
  })

  socket.on('conversation-updated', async () => {
    await loadConversations()
  })

  socket.on('user-typing', (data) => {
    if (selectedConversation.value && data.conversationId === selectedConversation.value._id) {
      customerTyping.value = data.isTyping
    }
  })
}

onMounted(async () => {
  await loadConversations()
  await loadWaitingCount()

  // Initialize socket
  const token = localStorage.getItem('token')
  if (token) {
    initSocket(token)
    setupSocketListeners()
  }

  // Auto refresh waiting count
  const interval = setInterval(loadWaitingCount, 30000)
  onUnmounted(() => clearInterval(interval))
})

onUnmounted(() => {
  const socket = getSocket()
  if (socket && selectedConversation.value) {
    socket.emit('leave-conversation', selectedConversation.value._id)
  }
})
</script>

<style scoped>
.chat-management {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-6);
}

.page-header h1 {
  font-size: var(--text-2xl);
  margin: 0;
}

.header-stats .stat.waiting {
  background-color: var(--warning);
  color: white;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.chat-container {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: var(--space-4);
  height: calc(100vh - 180px);
  min-height: 500px;
}

/* Conversation List */
.conversation-list {
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.list-header h3 {
  margin: 0;
  font-size: var(--text-lg);
}

.list-header select {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
}

.list-content {
  flex: 1;
  overflow-y: auto;
}

.loading-state,
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
}

.conversation-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  cursor: pointer;
  border-bottom: 1px solid var(--border-light);
  transition: background-color 0.2s ease;
}

.conversation-item:hover {
  background-color: var(--bg-secondary);
}

.conversation-item.active {
  background-color: var(--primary-50);
  border-left: 3px solid var(--primary-600);
}

.conversation-item.waiting {
  background-color: #fef3c7;
}

.conversation-item.unread .conv-name {
  font-weight: var(--font-bold);
}

.conv-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: var(--primary-100);
  color: var(--primary-700);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-medium);
  flex-shrink: 0;
  overflow: hidden;
}

.conv-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.conv-info {
  flex: 1;
  min-width: 0;
}

.conv-name {
  font-weight: var(--font-medium);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.unread-badge {
  background-color: var(--error);
  color: white;
  font-size: 10px;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.conv-preview {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conv-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
}

.conv-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.conv-status {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

.conv-status.waiting {
  background-color: var(--warning);
  color: white;
}

.conv-status.active {
  background-color: var(--success);
  color: white;
}

.conv-status.closed {
  background-color: var(--gray-400);
  color: white;
}

/* Chat Area */
.chat-area {
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.no-selection {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
}

.no-selection svg {
  margin-bottom: var(--space-4);
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
}

.customer-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.customer-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: var(--primary-100);
  color: var(--primary-700);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-medium);
  overflow: hidden;
}

.customer-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.customer-details h4 {
  margin: 0;
  font-size: var(--text-base);
}

.customer-details span {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.chat-actions {
  display: flex;
  gap: var(--space-2);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  background-color: var(--bg-secondary);
}

.message {
  max-width: 70%;
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
}

.message.staff {
  align-self: flex-end;
  background-color: var(--primary-600);
  color: white;
  border-bottom-right-radius: 4px;
}

.message.customer {
  align-self: flex-start;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-light);
  border-bottom-left-radius: 4px;
}

.message.bot {
  align-self: flex-start;
  background-color: var(--gray-100);
  color: var(--text-secondary);
  border-bottom-left-radius: 4px;
  font-style: italic;
}

.message-content {
  white-space: pre-wrap;
  word-break: break-word;
}

.message-time {
  font-size: 10px;
  opacity: 0.7;
  margin-top: 4px;
  text-align: right;
}

.typing-indicator .message-content {
  display: flex;
  gap: 4px;
  padding: 8px 12px;
}

.typing-indicator .dot {
  width: 8px;
  height: 8px;
  background-color: var(--gray-400);
  border-radius: 50%;
  animation: typing 1.4s infinite ease-in-out both;
}

.typing-indicator .dot:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator .dot:nth-child(2) { animation-delay: -0.16s; }

@keyframes typing {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.6; }
  40% { transform: scale(1); opacity: 1; }
}

.chat-input {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-4);
  border-top: 1px solid var(--border-light);
}

.chat-input input {
  flex: 1;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  outline: none;
}

.chat-input input:focus {
  border-color: var(--primary-500);
}

.chat-input button {
  width: 44px;
  height: 44px;
  background-color: var(--primary-600);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}

.chat-input button:hover:not(:disabled) {
  background-color: var(--primary-700);
}

.chat-input button:disabled {
  background-color: var(--gray-300);
  cursor: not-allowed;
}

.chat-status-message {
  padding: var(--space-4);
  text-align: center;
  color: var(--text-secondary);
  background-color: var(--bg-secondary);
  border-top: 1px solid var(--border-light);
}

/* Responsive */
@media (max-width: 900px) {
  .chat-container {
    grid-template-columns: 1fr;
    height: auto;
  }

  .conversation-list {
    max-height: 300px;
  }

  .chat-area {
    min-height: 400px;
  }
}
</style>
