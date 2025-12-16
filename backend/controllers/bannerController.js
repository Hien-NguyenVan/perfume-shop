const Banner = require('../models/Banner');
const fs = require('fs');
const path = require('path');

// Helper: Delete image file
const deleteImageFile = (imageUrl) => {
  if (!imageUrl) return;
  const imagePath = path.join(__dirname, '..', imageUrl);
  if (fs.existsSync(imagePath)) {
    fs.unlinkSync(imagePath);
  }
};

// @desc    Get active banners/images (public)
// @route   GET /api/banners/active
// @access  Public
exports.getActiveBanners = async (req, res, next) => {
  try {
    const now = new Date();

    const campaigns = await Banner.find({
      isActive: true,
      $and: [
        {
          $or: [
            { startDate: null },
            { startDate: { $lte: now } }
          ]
        },
        {
          $or: [
            { endDate: null },
            { endDate: { $gte: now } }
          ]
        }
      ],
      'images.0': { $exists: true }
    }).sort({ createdAt: -1 });

    // Flatten all images from all active campaigns
    const allImages = [];
    campaigns.forEach(campaign => {
      campaign.images
        .sort((a, b) => a.order - b.order)
        .forEach(img => {
          allImages.push({
            _id: img._id,
            campaignId: campaign._id,
            campaignName: campaign.name,
            url: img.url,
            link: img.link
          });
        });
    });

    res.json({
      success: true,
      data: allImages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all campaigns (admin)
// @route   GET /api/banners
// @access  Private/Admin
exports.getCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Banner.find()
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: campaigns
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single campaign
// @route   GET /api/banners/:id
// @access  Private/Admin
exports.getCampaign = async (req, res, next) => {
  try {
    const campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    res.json({
      success: true,
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create campaign
// @route   POST /api/banners
// @access  Private/Admin
exports.createCampaign = async (req, res, next) => {
  try {
    const { name, description, isActive, startDate, endDate } = req.body;

    const campaignData = {
      name,
      description: description || '',
      images: [],
      isActive: isActive !== 'false' && isActive !== false,
      startDate: startDate || null,
      endDate: endDate || null
    };

    const campaign = await Banner.create(campaignData);

    res.status(201).json({
      success: true,
      message: 'Tạo chiến dịch thành công',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update campaign
// @route   PUT /api/banners/:id
// @access  Private/Admin
exports.updateCampaign = async (req, res, next) => {
  try {
    let campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    const updateData = {
      name: req.body.name,
      description: req.body.description || '',
      isActive: req.body.isActive !== 'false' && req.body.isActive !== false,
      startDate: req.body.startDate || null,
      endDate: req.body.endDate || null
    };

    campaign = await Banner.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Cập nhật chiến dịch thành công',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete campaign and all its images
// @route   DELETE /api/banners/:id
// @access  Private/Admin
exports.deleteCampaign = async (req, res, next) => {
  try {
    const campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    // Delete all image files
    campaign.images.forEach(img => {
      deleteImageFile(img.url);
    });

    await campaign.deleteOne();

    res.json({
      success: true,
      message: 'Xóa chiến dịch thành công'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add image to campaign
// @route   POST /api/banners/:id/images
// @access  Private/Admin
exports.addImage = async (req, res, next) => {
  try {
    const campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      // Delete uploaded file if campaign not found
      if (req.file) {
        deleteImageFile(`/uploads/${req.file.filename}`);
      }
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng upload hình ảnh'
      });
    }

    const newImage = {
      url: `/uploads/${req.file.filename}`,
      link: req.body.link || '',
      order: campaign.images.length
    };

    campaign.images.push(newImage);
    await campaign.save();

    res.status(201).json({
      success: true,
      message: 'Thêm ảnh thành công',
      data: campaign
    });
  } catch (error) {
    // Delete uploaded file if error
    if (req.file) {
      deleteImageFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

// @desc    Update image in campaign (link, order)
// @route   PUT /api/banners/:id/images/:imageId
// @access  Private/Admin
exports.updateImage = async (req, res, next) => {
  try {
    const campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    const image = campaign.images.id(req.params.imageId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ảnh'
      });
    }

    if (req.body.link !== undefined) {
      image.link = req.body.link;
    }
    if (req.body.order !== undefined) {
      image.order = req.body.order;
    }

    await campaign.save();

    res.json({
      success: true,
      message: 'Cập nhật ảnh thành công',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete image from campaign
// @route   DELETE /api/banners/:id/images/:imageId
// @access  Private/Admin
exports.deleteImage = async (req, res, next) => {
  try {
    const campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    const image = campaign.images.id(req.params.imageId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ảnh'
      });
    }

    // Delete image file
    deleteImageFile(image.url);

    // Remove image from array
    campaign.images.pull(req.params.imageId);
    await campaign.save();

    res.json({
      success: true,
      message: 'Xóa ảnh thành công',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reorder images in campaign
// @route   PUT /api/banners/:id/reorder
// @access  Private/Admin
exports.reorderImages = async (req, res, next) => {
  try {
    const { imageIds } = req.body;
    const campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    if (!imageIds || !Array.isArray(imageIds)) {
      return res.status(400).json({
        success: false,
        message: 'Dữ liệu không hợp lệ'
      });
    }

    // Update order for each image
    imageIds.forEach((imageId, index) => {
      const image = campaign.images.id(imageId);
      if (image) {
        image.order = index;
      }
    });

    await campaign.save();

    res.json({
      success: true,
      message: 'Cập nhật thứ tự ảnh thành công',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle campaign active status
// @route   PUT /api/banners/:id/toggle
// @access  Private/Admin
exports.toggleCampaign = async (req, res, next) => {
  try {
    const campaign = await Banner.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy chiến dịch'
      });
    }

    campaign.isActive = !campaign.isActive;
    await campaign.save();

    res.json({
      success: true,
      message: campaign.isActive ? 'Đã bật chiến dịch' : 'Đã tắt chiến dịch',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};
