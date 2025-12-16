<!--
  BannerManagement.vue - Trang quản lý chiến dịch banner
  CRUD chiến dịch banner hiển thị trên trang chủ
  Hỗ trợ upload nhiều ảnh, gắn link và bật/tắt chiến dịch
-->
<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Quản lý Chiến dịch Banner</h1>
      <button class="btn btn-primary" @click="openCampaignModal()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Tạo chiến dịch
      </button>
    </div>

    <!-- Campaign List -->
    <div class="card">
      <div v-if="loading" class="loading-container">
        <Loading />
      </div>

      <div v-else-if="campaigns.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
        <p>Chưa có chiến dịch nào</p>
        <button class="btn btn-primary" @click="openCampaignModal()">Tạo chiến dịch đầu tiên</button>
      </div>

      <div v-else class="campaign-list">
        <div
          v-for="campaign in campaigns"
          :key="campaign._id"
          class="campaign-card"
          :class="{ 'campaign-inactive': !campaign.isActive }"
        >
          <div class="campaign-header">
            <div class="campaign-info">
              <div class="campaign-title-row">
                <h3 class="campaign-name">{{ campaign.name }}</h3>
                <span
                  class="status-badge"
                  :class="campaign.isActive ? 'status-active' : 'status-inactive'"
                >
                  {{ campaign.isActive ? 'Đang bật' : 'Đã tắt' }}
                </span>
              </div>
              <p v-if="campaign.description" class="campaign-desc">{{ campaign.description }}</p>
              <div class="campaign-meta">
                <span class="meta-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <polyline points="21 15 16 10 5 21"/>
                  </svg>
                  {{ campaign.images?.length || 0 }} ảnh
                </span>
                <span v-if="campaign.startDate" class="meta-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  {{ formatDate(campaign.startDate) }}
                  <template v-if="campaign.endDate"> - {{ formatDate(campaign.endDate) }}</template>
                  <template v-else> - Không giới hạn</template>
                </span>
              </div>
            </div>
            <div class="campaign-actions">
              <button
                class="btn-icon"
                @click="toggleCampaign(campaign)"
                :title="campaign.isActive ? 'Tắt chiến dịch' : 'Bật chiến dịch'"
              >
                <svg v-if="campaign.isActive" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
              <button class="btn-icon" @click="openCampaignModal(campaign)" title="Sửa thông tin">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
              <button class="btn-icon btn-icon-danger" @click="confirmDeleteCampaign(campaign)" title="Xóa chiến dịch">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3,6 5,6 21,6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Images Section -->
          <div class="campaign-images">
            <div class="images-header">
              <span class="images-title">Danh sách ảnh</span>
              <label class="btn btn-sm btn-outline">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  @change="(e) => handleAddMoreImages(campaign, e)"
                  hidden
                />
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Thêm ảnh
              </label>
            </div>
            <div v-if="campaign.images?.length > 0" class="images-grid">
              <div
                v-for="(image, index) in sortedImages(campaign.images)"
                :key="image._id"
                class="image-item"
              >
                <div class="image-wrapper">
                  <img :src="image.url" :alt="`Ảnh ${index + 1}`" />
                  <div class="image-overlay">
                    <span class="image-order">#{{ index + 1 }}</span>
                    <div class="image-actions">
                      <button
                        v-if="image.link"
                        class="btn-img-action"
                        @click="openLink(image.link)"
                        title="Mở link"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                          <polyline points="15 3 21 3 21 9"/>
                          <line x1="10" y1="14" x2="21" y2="3"/>
                        </svg>
                      </button>
                      <button
                        class="btn-img-action"
                        @click="openEditImageModal(campaign, image)"
                        title="Sửa link"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button
                        class="btn-img-action btn-img-danger"
                        @click="confirmDeleteImage(campaign, image)"
                        title="Xóa ảnh"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <line x1="18" y1="6" x2="6" y2="18"/>
                          <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                <span v-if="image.link" class="image-link-indicator" title="Có link">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                  </svg>
                </span>
              </div>
            </div>
            <div v-else class="no-images">
              <p>Chưa có ảnh nào. Thêm ảnh để hiển thị trên trang chủ.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Modal (Create/Edit) -->
    <Modal v-model="showCampaignModal" :title="isEditing ? 'Sửa chiến dịch' : 'Tạo chiến dịch'" size="lg" :close-on-overlay="false">
      <form @submit.prevent="saveCampaign" class="campaign-form">
        <div class="form-group">
          <label class="form-label">Tên chiến dịch <span class="required">*</span></label>
          <input
            v-model="campaignForm.name"
            type="text"
            class="form-input"
            placeholder="VD: Khuyến mãi Tết 2025"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Mô tả</label>
          <textarea
            v-model="campaignForm.description"
            class="form-textarea"
            rows="2"
            placeholder="Mô tả ngắn về chiến dịch"
          ></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Ngày bắt đầu</label>
            <input
              v-model="campaignForm.startDate"
              type="date"
              class="form-input"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Ngày kết thúc</label>
            <input
              v-model="campaignForm.endDate"
              type="date"
              class="form-input"
            />
            <span class="form-hint">Để trống = không giới hạn</span>
          </div>
        </div>

        <div class="form-group">
          <label class="form-check">
            <input v-model="campaignForm.isActive" type="checkbox" class="form-check-input" />
            <span class="form-check-label">Bật chiến dịch</span>
          </label>
        </div>

        <!-- Images Section in Form -->
        <div class="form-group">
          <label class="form-label">
            Hình ảnh banner
            <span v-if="!isEditing" class="required">*</span>
          </label>

          <!-- Existing Images (only when editing) -->
          <div v-if="isEditing && campaignForm.existingImages?.length > 0" class="existing-images">
            <div class="existing-images-label">Ảnh hiện tại:</div>
            <div class="preview-grid">
              <div
                v-for="(image, index) in campaignForm.existingImages"
                :key="image._id"
                class="preview-item"
              >
                <img :src="image.url" :alt="`Ảnh ${index + 1}`" />
                <span class="preview-order">#{{ index + 1 }}</span>
              </div>
            </div>
          </div>

          <!-- New Images Preview -->
          <div v-if="imagePreviews.length > 0" class="new-images-preview">
            <div class="new-images-label">{{ isEditing ? 'Ảnh mới thêm:' : 'Ảnh đã chọn:' }}</div>
            <div class="preview-grid">
              <div
                v-for="(preview, index) in imagePreviews"
                :key="index"
                class="preview-item"
              >
                <img :src="preview.url" :alt="`Ảnh mới ${index + 1}`" />
                <button type="button" class="btn-remove-preview" @click="removePreviewImage(index)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Upload Area -->
          <label class="upload-area">
            <input
              type="file"
              accept="image/*"
              multiple
              @change="handleImagesSelect"
              hidden
              ref="fileInput"
            />
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <span>Click để chọn ảnh (có thể chọn nhiều ảnh)</span>
            <span class="upload-hint">Khuyến nghị: 1920x820px (21:9)</span>
          </label>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="closeCampaignModal">Hủy</button>
        <button
          type="button"
          class="btn btn-primary"
          @click="saveCampaign"
          :disabled="saving"
        >
          <span v-if="saving" class="saving-text">
            <span class="spinner-small"></span>
            {{ uploadProgress }}
          </span>
          <span v-else>{{ isEditing ? 'Cập nhật' : 'Tạo mới' }}</span>
        </button>
      </template>
    </Modal>

    <!-- Edit Image Link Modal -->
    <Modal v-model="showEditImageModal" title="Sửa link ảnh" size="sm">
      <div class="form-group">
        <label class="form-label">Đường dẫn (URL)</label>
        <input
          v-model="editImageForm.link"
          type="text"
          class="form-input"
          placeholder="https://example.com/page"
        />
        <span class="form-hint">Khi click vào ảnh sẽ mở link này</span>
      </div>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showEditImageModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-primary"
          @click="updateImageLink"
          :disabled="savingImage"
        >
          {{ savingImage ? 'Đang lưu...' : 'Lưu' }}
        </button>
      </template>
    </Modal>

    <!-- Delete Campaign Modal -->
    <Modal v-model="showDeleteCampaignModal" title="Xác nhận xóa chiến dịch" size="sm">
      <p>Bạn có chắc muốn xóa chiến dịch <strong>{{ campaignToDelete?.name }}</strong>?</p>
      <p class="text-warning">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        Tất cả {{ campaignToDelete?.images?.length || 0 }} ảnh trong chiến dịch sẽ bị xóa vĩnh viễn!
      </p>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showDeleteCampaignModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-danger"
          @click="deleteCampaign"
          :disabled="deleting"
        >
          {{ deleting ? 'Đang xóa...' : 'Xóa chiến dịch' }}
        </button>
      </template>
    </Modal>

    <!-- Delete Image Modal -->
    <Modal v-model="showDeleteImageModal" title="Xác nhận xóa ảnh" size="sm">
      <p>Bạn có chắc muốn xóa ảnh này?</p>
      <p class="text-muted text-sm">Hành động này không thể hoàn tác.</p>

      <template #footer>
        <button type="button" class="btn btn-secondary" @click="showDeleteImageModal = false">Hủy</button>
        <button
          type="button"
          class="btn btn-danger"
          @click="deleteImage"
          :disabled="deletingImage"
        >
          {{ deletingImage ? 'Đang xóa...' : 'Xóa' }}
        </button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
/**
 * Script xử lý logic quản lý banner
 * - Fetch danh sách chiến dịch banner từ API
 * - Tạo/sửa/xóa chiến dịch và quản lý ảnh trong chiến dịch
 * - Upload ảnh mới, cập nhật link ảnh, xóa ảnh
 * - Bật/tắt trạng thái hiển thị chiến dịch
 */
import { ref, onMounted } from 'vue'
import { bannerAPI } from '@/services/api'
import { useToastStore } from '@/stores/toast'
import Modal from '@/components/common/Modal.vue'
import Loading from '@/components/common/Loading.vue'

const toastStore = useToastStore()

const campaigns = ref([])
const loading = ref(true)

// Campaign modal
const showCampaignModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const uploadProgress = ref('')
const fileInput = ref(null)
const defaultCampaignForm = {
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  isActive: true,
  existingImages: []
}
const campaignForm = ref({ ...defaultCampaignForm })

// Image handling
const selectedFiles = ref([])
const imagePreviews = ref([])
const savingImage = ref(false)

// Edit image modal
const showEditImageModal = ref(false)
const editImageForm = ref({ campaignId: '', imageId: '', link: '' })

// Delete campaign modal
const showDeleteCampaignModal = ref(false)
const campaignToDelete = ref(null)
const deleting = ref(false)

// Delete image modal
const showDeleteImageModal = ref(false)
const imageToDelete = ref({ campaignId: '', imageId: '' })
const deletingImage = ref(false)

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('vi-VN')
}

const sortedImages = (images) => {
  if (!images) return []
  return [...images].sort((a, b) => a.order - b.order)
}

const openLink = (url) => {
  window.open(url, '_blank')
}

const fetchCampaigns = async () => {
  loading.value = true
  try {
    const response = await bannerAPI.getAll()
    campaigns.value = response.data || []
  } catch (error) {
    console.error('Error fetching campaigns:', error)
  } finally {
    loading.value = false
  }
}

// Campaign CRUD
const openCampaignModal = (campaign = null) => {
  // Reset file selection
  selectedFiles.value = []
  imagePreviews.value = []

  if (campaign) {
    isEditing.value = true
    campaignForm.value = {
      _id: campaign._id,
      name: campaign.name,
      description: campaign.description || '',
      startDate: campaign.startDate ? new Date(campaign.startDate).toISOString().split('T')[0] : '',
      endDate: campaign.endDate ? new Date(campaign.endDate).toISOString().split('T')[0] : '',
      isActive: campaign.isActive,
      existingImages: campaign.images || []
    }
  } else {
    isEditing.value = false
    campaignForm.value = { ...defaultCampaignForm, existingImages: [] }
  }
  showCampaignModal.value = true
}

const closeCampaignModal = () => {
  showCampaignModal.value = false
  // Cleanup previews
  imagePreviews.value.forEach(p => URL.revokeObjectURL(p.url))
  imagePreviews.value = []
  selectedFiles.value = []
}

const handleImagesSelect = (event) => {
  const files = Array.from(event.target.files)
  if (files.length === 0) return

  files.forEach(file => {
    selectedFiles.value.push(file)
    imagePreviews.value.push({
      url: URL.createObjectURL(file),
      file: file
    })
  })

  // Reset input to allow selecting same files again
  event.target.value = ''
}

const removePreviewImage = (index) => {
  URL.revokeObjectURL(imagePreviews.value[index].url)
  imagePreviews.value.splice(index, 1)
  selectedFiles.value.splice(index, 1)
}

const saveCampaign = async () => {
  if (!campaignForm.value.name.trim()) {
    toastStore.error('Vui lòng nhập tên chiến dịch')
    return
  }

  // Validate: new campaign must have at least 1 image
  if (!isEditing.value && selectedFiles.value.length === 0) {
    toastStore.error('Vui lòng chọn ít nhất 1 ảnh cho chiến dịch')
    return
  }

  if (campaignForm.value.startDate && campaignForm.value.endDate) {
    if (new Date(campaignForm.value.endDate) < new Date(campaignForm.value.startDate)) {
      toastStore.error('Ngày kết thúc phải sau ngày bắt đầu')
      return
    }
  }

  saving.value = true
  uploadProgress.value = 'Đang lưu...'

  try {
    const data = {
      name: campaignForm.value.name.trim(),
      description: campaignForm.value.description.trim(),
      startDate: campaignForm.value.startDate || null,
      endDate: campaignForm.value.endDate || null,
      isActive: campaignForm.value.isActive
    }

    let campaignId

    if (isEditing.value) {
      await bannerAPI.update(campaignForm.value._id, data)
      campaignId = campaignForm.value._id
    } else {
      const response = await bannerAPI.create(data)
      campaignId = response.data._id
    }

    // Upload images if any selected
    if (selectedFiles.value.length > 0) {
      uploadProgress.value = `Đang tải ảnh (0/${selectedFiles.value.length})...`

      for (let i = 0; i < selectedFiles.value.length; i++) {
        uploadProgress.value = `Đang tải ảnh (${i + 1}/${selectedFiles.value.length})...`

        const formData = new FormData()
        formData.append('image', selectedFiles.value[i])
        formData.append('link', '')

        await bannerAPI.addImage(campaignId, formData)
      }
    }

    toastStore.success(isEditing.value ? 'Cập nhật chiến dịch thành công' : 'Tạo chiến dịch thành công')
    closeCampaignModal()
    fetchCampaigns()
  } catch (error) {
    console.error('Error saving campaign:', error)
  } finally {
    saving.value = false
    uploadProgress.value = ''
  }
}

const toggleCampaign = async (campaign) => {
  try {
    await bannerAPI.toggle(campaign._id)
    toastStore.success(campaign.isActive ? 'Đã tắt chiến dịch' : 'Đã bật chiến dịch')
    fetchCampaigns()
  } catch (error) {
    console.error('Error toggling campaign:', error)
  }
}

const confirmDeleteCampaign = (campaign) => {
  campaignToDelete.value = campaign
  showDeleteCampaignModal.value = true
}

const deleteCampaign = async () => {
  deleting.value = true
  try {
    await bannerAPI.delete(campaignToDelete.value._id)
    toastStore.success('Xóa chiến dịch thành công')
    showDeleteCampaignModal.value = false
    fetchCampaigns()
  } catch (error) {
    console.error('Error deleting campaign:', error)
  } finally {
    deleting.value = false
  }
}

// Add more images to existing campaign
const handleAddMoreImages = async (campaign, event) => {
  const files = Array.from(event.target.files)
  if (files.length === 0) return

  // Reset input
  event.target.value = ''

  toastStore.info(`Đang tải ${files.length} ảnh...`)

  try {
    for (let i = 0; i < files.length; i++) {
      const formData = new FormData()
      formData.append('image', files[i])
      formData.append('link', '')

      await bannerAPI.addImage(campaign._id, formData)
    }

    toastStore.success(`Đã thêm ${files.length} ảnh thành công`)
    fetchCampaigns()
  } catch (error) {
    console.error('Error adding images:', error)
    toastStore.error('Có lỗi khi tải ảnh')
  }
}

// Edit image link
const openEditImageModal = (campaign, image) => {
  editImageForm.value = {
    campaignId: campaign._id,
    imageId: image._id,
    link: image.link || ''
  }
  showEditImageModal.value = true
}

const updateImageLink = async () => {
  savingImage.value = true
  try {
    await bannerAPI.updateImage(
      editImageForm.value.campaignId,
      editImageForm.value.imageId,
      { link: editImageForm.value.link.trim() }
    )
    toastStore.success('Cập nhật link thành công')
    showEditImageModal.value = false
    fetchCampaigns()
  } catch (error) {
    console.error('Error updating image:', error)
  } finally {
    savingImage.value = false
  }
}

// Delete image
const confirmDeleteImage = (campaign, image) => {
  imageToDelete.value = { campaignId: campaign._id, imageId: image._id }
  showDeleteImageModal.value = true
}

const deleteImage = async () => {
  deletingImage.value = true
  try {
    await bannerAPI.deleteImage(imageToDelete.value.campaignId, imageToDelete.value.imageId)
    toastStore.success('Xóa ảnh thành công')
    showDeleteImageModal.value = false
    fetchCampaigns()
  } catch (error) {
    console.error('Error deleting image:', error)
  } finally {
    deletingImage.value = false
  }
}

onMounted(() => {
  fetchCampaigns()
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-6);
}

.page-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  margin: 0;
}

.card {
  background-color: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-6);
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: var(--space-12);
}

.empty-state {
  text-align: center;
  padding: var(--space-12);
  color: var(--text-tertiary);
}

.empty-state svg {
  margin-bottom: var(--space-4);
}

.empty-state p {
  margin-bottom: var(--space-4);
}

/* Campaign List */
.campaign-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.campaign-card {
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.campaign-inactive {
  opacity: 0.7;
  background-color: var(--gray-50);
}

.campaign-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: var(--space-4);
  background-color: var(--bg-secondary);
  border-bottom: 1px solid var(--border-light);
}

.campaign-info {
  flex: 1;
}

.campaign-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-2);
}

.campaign-name {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  margin: 0;
}

.status-badge {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.status-active {
  background-color: var(--success);
  color: white;
}

.status-inactive {
  background-color: var(--gray-400);
  color: white;
}

.campaign-desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0 0 var(--space-2);
}

.campaign-meta {
  display: flex;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.campaign-actions {
  display: flex;
  gap: var(--space-2);
}

.btn-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  cursor: pointer;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.btn-icon:hover {
  background-color: var(--primary-50);
  border-color: var(--primary-200);
  color: var(--primary-600);
}

.btn-icon-danger:hover {
  background-color: var(--error-50);
  border-color: var(--error-200);
  color: var(--error-600);
}

/* Images Section */
.campaign-images {
  padding: var(--space-4);
}

.images-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
}

.images-title {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
}

.images-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
}

.image-item {
  position: relative;
}

.image-wrapper {
  position: relative;
  aspect-ratio: 21 / 9;
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--gray-100);
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%);
  opacity: 0;
  transition: opacity 0.2s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: var(--space-2);
}

.image-item:hover .image-overlay {
  opacity: 1;
}

.image-order {
  background-color: rgba(0,0,0,0.5);
  color: white;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  align-self: flex-start;
}

.image-actions {
  display: flex;
  gap: var(--space-1);
  justify-content: flex-end;
}

.btn-img-action {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.btn-img-action:hover {
  background-color: var(--primary-50);
  color: var(--primary-600);
}

.btn-img-danger:hover {
  background-color: var(--error-50);
  color: var(--error-600);
}

.image-link-indicator {
  position: absolute;
  bottom: var(--space-1);
  right: var(--space-1);
  background-color: var(--primary-500);
  color: white;
  padding: 2px 4px;
  border-radius: var(--radius-sm);
}

.no-images {
  text-align: center;
  padding: var(--space-6);
  color: var(--text-tertiary);
  background-color: var(--gray-50);
  border-radius: var(--radius-md);
  border: 1px dashed var(--border-medium);
}

.no-images p {
  margin: 0;
  font-size: var(--text-sm);
}

/* Form Styles */
.campaign-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.form-label {
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
}

.required {
  color: var(--error-500);
}

.form-input,
.form-textarea {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-medium);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--primary-500);
}

.form-hint {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Image Upload in Form */
.existing-images,
.new-images-preview {
  margin-bottom: var(--space-3);
}

.existing-images-label,
.new-images-label {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-bottom: var(--space-2);
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-2);
}

.preview-item {
  position: relative;
  aspect-ratio: 21 / 9;
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--gray-100);
}

.preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-order {
  position: absolute;
  top: var(--space-1);
  left: var(--space-1);
  background-color: rgba(0,0,0,0.6);
  color: white;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-size: 10px;
  font-weight: var(--font-medium);
}

.btn-remove-preview {
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--error-500);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-remove-preview:hover {
  background-color: var(--error-600);
}

.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-6);
  border: 2px dashed var(--border-medium);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-tertiary);
}

.upload-area:hover {
  border-color: var(--primary-400);
  background-color: var(--primary-50);
}

.upload-area svg {
  margin-bottom: var(--space-2);
}

.upload-area span {
  font-size: var(--text-sm);
}

.upload-hint {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: var(--space-1);
}

/* Checkbox */
.form-check {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
}

.form-check-input {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.form-check-label {
  font-size: var(--text-sm);
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-weight: var(--font-medium);
  font-size: var(--text-sm);
  transition: all var(--transition-fast);
  cursor: pointer;
  border: none;
}

.btn-sm {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-xs);
}

.btn-primary {
  background-color: var(--primary-600);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-700);
}

.btn-secondary {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.btn-secondary:hover {
  background-color: var(--gray-200);
}

.btn-outline {
  background-color: transparent;
  border: 1px solid var(--border-medium);
  color: var(--text-primary);
}

.btn-outline:hover {
  background-color: var(--bg-secondary);
}

.btn-danger {
  background-color: var(--error-600);
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: var(--error-700);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.saving-text {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.spinner-small {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.text-muted {
  color: var(--text-tertiary);
}

.text-warning {
  color: var(--warning);
  font-size: var(--text-sm);
}

.text-sm {
  font-size: var(--text-sm);
}

/* Responsive */
@media (max-width: 1024px) {
  .images-grid,
  .preview-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .images-grid,
  .preview-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .campaign-header {
    flex-direction: column;
    gap: var(--space-3);
  }

  .campaign-actions {
    align-self: flex-end;
  }
}

@media (max-width: 640px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .images-grid,
  .preview-grid {
    grid-template-columns: 1fr;
  }
}
</style>
