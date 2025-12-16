const express = require('express');
const router = express.Router();
const bannerController = require('../controllers/bannerController');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/active', bannerController.getActiveBanners);

// Admin routes - Campaign
router.get('/', protect, admin, bannerController.getCampaigns);
router.get('/:id', protect, admin, bannerController.getCampaign);
router.post('/', protect, admin, bannerController.createCampaign);
router.put('/:id', protect, admin, bannerController.updateCampaign);
router.delete('/:id', protect, admin, bannerController.deleteCampaign);
router.put('/:id/toggle', protect, admin, bannerController.toggleCampaign);

// Admin routes - Images in Campaign
router.post('/:id/images', protect, admin, upload.single('image'), bannerController.addImage);
router.put('/:id/images/:imageId', protect, admin, bannerController.updateImage);
router.delete('/:id/images/:imageId', protect, admin, bannerController.deleteImage);
router.put('/:id/reorder', protect, admin, bannerController.reorderImages);

module.exports = router;
