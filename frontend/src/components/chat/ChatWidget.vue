<template>
  <div class="chat-widget" v-if="authStore.isAuthenticated && !authStore.isStaff">
    <!-- Chat Toggle Button -->
    <button
      class="chat-toggle"
      @click="toggleChat"
      :class="{ 'has-unread': unreadCount > 0 }"
    >
      <svg v-if="!isOpen" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
      <span v-if="unreadCount > 0" class="unread-badge">{{ unreadCount }}</span>
    </button>

    <!-- Chat Window -->
    <div class="chat-window" v-show="isOpen">
      <!-- Header -->
      <div class="chat-header">
        <div class="chat-header-info">
          <h4>Ho tro truc tuyen</h4>
          <span class="status-text" :class="statusClass">{{ statusText }}</span>
        </div>
        <button class="chat-close" @click="toggleChat">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- Messages -->
      <div class="chat-messages" ref="messagesContainer">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          class="message"
          :class="getMessageClass(msg)"
        >
          <div class="message-content">{{ msg.content }}</div>
          <div class="message-time">{{ formatTime(msg.createdAt) }}</div>
        </div>

        <!-- Typing indicator -->
        <div v-if="staffTyping" class="message bot typing-indicator">
          <div class="message-content">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
        </div>
      </div>

      <!-- Request Staff Button (when in bot mode) -->
      <div class="chat-request-staff" v-if="conversation?.status === 'bot'">
        <button @click="requestStaff" class="btn-request-staff">
          Chat voi nhan vien
        </button>
      </div>

      <!-- Waiting Message -->
      <div class="chat-waiting" v-if="conversation?.status === 'waiting'">
        <div class="waiting-spinner"></div>
        <span>Dang cho nhan vien...</span>
      </div>

      <!-- Input -->
      <div class="chat-input">
        <input
          v-model="newMessage"
          type="text"
          placeholder="Nhap tin nhan..."
          @keyup.enter="sendMessage"
          @input="handleTyping"
          :disabled="conversation?.status === 'closed'"
        />
        <button
          @click="sendMessage"
          :disabled="!newMessage.trim() || conversation?.status === 'closed'"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { chatAPI } from '@/services/api'
import { initSocket, disconnectSocket, getSocket } from '@/services/socket'

const authStore = useAuthStore()

const isOpen = ref(false)
const conversation = ref(null)
const messages = ref([])
const newMessage = ref('')
const unreadCount = ref(0)
const staffTyping = ref(false)
const messagesContainer = ref(null)
const typingTimeout = ref(null)

const statusText = computed(() => {
  if (!conversation.value) return 'Dang ket noi...'
  switch (conversation.value.status) {
    case 'bot': return 'Bot dang ho tro'
    case 'waiting': return 'Dang cho nhan vien'
    case 'active': return 'Dang tro chuyen'
    case 'closed': return 'Da ket thuc'
    default: return ''
  }
})

const statusClass = computed(() => {
  if (!conversation.value) return ''
  return `status-${conversation.value.status}`
})

const getMessageClass = (msg) => {
  return {
    'customer': msg.senderType === 'customer',
    'bot': msg.senderType === 'bot',
    'staff': msg.senderType === 'staff'
  }
}

const formatTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const toggleChat = async () => {
  isOpen.value = !isOpen.value

  if (isOpen.value && !conversation.value) {
    await loadConversation()
  }

  if (isOpen.value && unreadCount.value > 0) {
    await markAsRead()
  }

  scrollToBottom()
}

const loadConversation = async () => {
  try {
    const response = await chatAPI.getConversation()
    conversation.value = response.conversation
    messages.value = response.conversation.messages || []
    unreadCount.value = response.conversation.unreadCount?.customer || 0

    // Initialize socket and join conversation
    const token = localStorage.getItem('token')
    if (token) {
      const socket = initSocket(token)
      socket.emit('join-conversation', conversation.value._id)
    }

    scrollToBottom()
  } catch (error) {
    console.error('Load conversation error:', error)
  }
}

const sendMessage = async () => {
  if (!newMessage.value.trim()) return

  const content = newMessage.value.trim()
  newMessage.value = ''

  try {
    const response = await chatAPI.sendMessage({ content })

    // Add customer message
    messages.value.push(response.customerMessage)

    // Add bot response if any
    if (response.botResponse) {
      messages.value.push(response.botResponse)
    }

    // Emit via socket
    const socket = getSocket()
    if (socket && conversation.value) {
      socket.emit('customer-message', {
        conversationId: conversation.value._id,
        message: response.customerMessage
      })
    }

    scrollToBottom()
  } catch (error) {
    console.error('Send message error:', error)
  }
}

const requestStaff = async () => {
  try {
    const response = await chatAPI.requestStaff()
    conversation.value = response.conversation
    messages.value = response.conversation.messages

    // Notify via socket
    const socket = getSocket()
    if (socket) {
      socket.emit('request-staff', conversation.value._id)
    }

    scrollToBottom()
  } catch (error) {
    console.error('Request staff error:', error)
  }
}

const markAsRead = async () => {
  try {
    await chatAPI.markAsRead()
    unreadCount.value = 0
  } catch (error) {
    console.error('Mark as read error:', error)
  }
}

const handleTyping = () => {
  const socket = getSocket()
  if (socket && conversation.value && conversation.value.status === 'active') {
    socket.emit('typing', {
      conversationId: conversation.value._id,
      isTyping: true
    })

    // Clear previous timeout
    if (typingTimeout.value) {
      clearTimeout(typingTimeout.value)
    }

    // Set new timeout to stop typing
    typingTimeout.value = setTimeout(() => {
      socket.emit('typing', {
        conversationId: conversation.value._id,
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
    if (conversation.value && data.conversationId === conversation.value._id) {
      messages.value.push(data.message)

      if (!isOpen.value) {
        unreadCount.value++
      } else {
        markAsRead()
      }

      scrollToBottom()
    }
  })

  socket.on('staff-joined', (data) => {
    if (conversation.value && data.conversationId === conversation.value._id) {
      conversation.value.status = 'active'
    }
  })

  socket.on('conversation-closed', (data) => {
    if (conversation.value && data.conversationId === conversation.value._id) {
      conversation.value.status = 'closed'
    }
  })

  socket.on('user-typing', (data) => {
    if (conversation.value && data.conversationId === conversation.value._id) {
      staffTyping.value = data.isTyping
    }
  })
}

onMounted(() => {
  if (authStore.isAuthenticated && !authStore.isStaff) {
    const token = localStorage.getItem('token')
    if (token) {
      initSocket(token)
      setupSocketListeners()
    }
  }
})

onUnmounted(() => {
  const socket = getSocket()
  if (socket && conversation.value) {
    socket.emit('leave-conversation', conversation.value._id)
  }
})

// Watch for auth changes
watch(() => authStore.isAuthenticated, (newVal) => {
  if (newVal && !authStore.isStaff) {
    const token = localStorage.getItem('token')
    if (token) {
      initSocket(token)
      setupSocketListeners()
    }
  } else {
    disconnectSocket()
    conversation.value = null
    messages.value = []
  }
})
</script>

<style scoped>
.chat-widget {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

.chat-toggle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: var(--primary-600);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-lg);
  transition: all 0.2s ease;
  position: relative;
}

.chat-toggle:hover {
  background-color: var(--primary-700);
  transform: scale(1.05);
}

.chat-toggle.has-unread {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(14, 165, 233, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(14, 165, 233, 0); }
  100% { box-shadow: 0 0 0 0 rgba(14, 165, 233, 0); }
}

.unread-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background-color: var(--error);
  color: white;
  font-size: 12px;
  font-weight: bold;
  min-width: 20px;
  height: 20px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chat-window {
  position: absolute;
  bottom: 70px;
  right: 0;
  width: 360px;
  height: 500px;
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--border-light);
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  background-color: var(--primary-600);
  color: white;
}

.chat-header-info h4 {
  margin: 0;
  font-size: var(--text-base);
}

.status-text {
  font-size: var(--text-xs);
  opacity: 0.9;
}

.status-text.status-active {
  color: #4ade80;
}

.status-text.status-waiting {
  color: #fbbf24;
}

.chat-close {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.8;
}

.chat-close:hover {
  opacity: 1;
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
  max-width: 80%;
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
}

.message.customer {
  align-self: flex-end;
  background-color: var(--primary-600);
  color: white;
  border-bottom-right-radius: 4px;
}

.message.bot,
.message.staff {
  align-self: flex-start;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-light);
  border-bottom-left-radius: 4px;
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

.chat-request-staff {
  padding: var(--space-3);
  background-color: var(--bg-primary);
  border-top: 1px solid var(--border-light);
}

.btn-request-staff {
  width: 100%;
  padding: var(--space-2) var(--space-4);
  background-color: var(--success);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: var(--font-medium);
  transition: background-color 0.2s ease;
}

.btn-request-staff:hover {
  background-color: #16a34a;
}

.chat-waiting {
  padding: var(--space-3);
  background-color: var(--bg-primary);
  border-top: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.waiting-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--gray-200);
  border-top-color: var(--primary-600);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.chat-input {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-3);
  background-color: var(--bg-primary);
  border-top: 1px solid var(--border-light);
}

.chat-input input {
  flex: 1;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  outline: none;
}

.chat-input input:focus {
  border-color: var(--primary-500);
}

.chat-input input:disabled {
  background-color: var(--bg-secondary);
  cursor: not-allowed;
}

.chat-input button {
  width: 40px;
  height: 40px;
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

@media (max-width: 480px) {
  .chat-window {
    width: calc(100vw - 32px);
    right: -8px;
    bottom: 64px;
    height: 450px;
  }
}
</style>
