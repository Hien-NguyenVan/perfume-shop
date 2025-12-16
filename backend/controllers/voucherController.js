const Voucher = require('../models/Voucher');
const { paginate, paginateResponse } = require('../utils/helpers');

// @desc    Check voucher validity
// @route   GET /api/vouchers/check/:code
// @access  Private
exports.checkVoucher = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { orderTotal } = req.query;

    // First find the voucher by code (any status)
    const voucher = await Voucher.findOne({ code: code.toUpperCase() });

    if (!voucher) {
      return res.status(404).json({
        success: false,
        message: 'Mã giảm giá không tồn tại'
      });
    }

    // Check if voucher is active
    if (!voucher.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã bị vô hiệu hóa'
      });
    }

    // Check if voucher has started
    const now = new Date();
    if (now < voucher.startDate) {
      return res.status(400).json({
        success: false,
        message: `Mã giảm giá sẽ có hiệu lực từ ${voucher.startDate.toLocaleDateString('vi-VN')}`
      });
    }

    // Check if voucher has expired
    if (now > voucher.endDate) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã hết hạn'
      });
    }

    // Check usage limit
    if (voucher.usageLimit !== null && voucher.usedCount >= voucher.usageLimit) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã hết lượt sử dụng'
      });
    }

    // Check minimum order value
    if (orderTotal && parseFloat(orderTotal) < voucher.minOrderValue) {
      return res.status(400).json({
        success: false,
        message: `Đơn hàng tối thiểu ${voucher.minOrderValue.toLocaleString('vi-VN')}đ để sử dụng mã này`
      });
    }

    // Calculate discount amount
    const discountAmount = orderTotal
      ? voucher.calculateDiscount(parseFloat(orderTotal))
      : null;

    res.json({
      success: true,
      data: {
        code: voucher.code,
        description: voucher.description,
        type: voucher.type,
        value: voucher.value,
        minOrderValue: voucher.minOrderValue,
        maxDiscount: voucher.maxDiscount,
        endDate: voucher.endDate,
        discountAmount,
        usageLimit: voucher.usageLimit,
        usedCount: voucher.usedCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public vouchers (for homepage and checkout)
// @route   GET /api/vouchers/public
// @access  Public
exports.getPublicVouchers = async (req, res, next) => {
  try {
    const now = new Date();

    const vouchers = await Voucher.find({
      isActive: true,
      isPublic: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
      $or: [
        { usageLimit: null },
        { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
      ]
    })
      .select('code description type value minOrderValue maxDiscount endDate usageLimit usedCount')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: vouchers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all vouchers (admin)
// @route   GET /api/vouchers
// @access  Private/Admin
exports.getVouchers = async (req, res, next) => {
  try {
    const { page, limit, active } = req.query;
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    let query = {};
    if (active === 'true') {
      query.isActive = true;
      query.endDate = { $gte: new Date() };
    } else if (active === 'false') {
      query.$or = [
        { isActive: false },
        { endDate: { $lt: new Date() } }
      ];
    }

    const [vouchers, total] = await Promise.all([
      Voucher.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Voucher.countDocuments(query)
    ]);

    res.json({
      success: true,
      ...paginateResponse(vouchers, total, pageNum, limitNum)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get voucher by ID (admin)
// @route   GET /api/vouchers/:id
// @access  Private/Admin
exports.getVoucher = async (req, res, next) => {
  try {
    const voucher = await Voucher.findById(req.params.id);

    if (!voucher) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy mã giảm giá'
      });
    }

    res.json({
      success: true,
      data: voucher
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create voucher (admin)
// @route   POST /api/vouchers
// @access  Private/Admin
exports.createVoucher = async (req, res, next) => {
  try {
    const {
      code,
      description,
      type,
      value,
      minOrderValue,
      maxDiscount,
      usageLimit,
      startDate,
      endDate,
      isPublic
    } = req.body;

    // Check if code already exists
    const existingVoucher = await Voucher.findOne({ code: code.toUpperCase() });
    if (existingVoucher) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã tồn tại'
      });
    }

    // Validate percent value
    if (type === 'percent' && value > 100) {
      return res.status(400).json({
        success: false,
        message: 'Giá trị phần trăm không được vượt quá 100'
      });
    }

    const voucher = await Voucher.create({
      code: code.toUpperCase(),
      description,
      type,
      value,
      minOrderValue: minOrderValue || 0,
      maxDiscount,
      usageLimit,
      startDate: startDate || new Date(),
      endDate,
      isPublic: isPublic || false
    });

    res.status(201).json({
      success: true,
      message: 'Tạo mã giảm giá thành công',
      data: voucher
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update voucher (admin)
// @route   PUT /api/vouchers/:id
// @access  Private/Admin
exports.updateVoucher = async (req, res, next) => {
  try {
    let voucher = await Voucher.findById(req.params.id);

    if (!voucher) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy mã giảm giá'
      });
    }

    // Check if new code conflicts
    if (req.body.code && req.body.code.toUpperCase() !== voucher.code) {
      const existingVoucher = await Voucher.findOne({ code: req.body.code.toUpperCase() });
      if (existingVoucher) {
        return res.status(400).json({
          success: false,
          message: 'Mã giảm giá đã tồn tại'
        });
      }
    }

    // Validate percent value
    if (req.body.type === 'percent' && req.body.value > 100) {
      return res.status(400).json({
        success: false,
        message: 'Giá trị phần trăm không được vượt quá 100'
      });
    }

    const updateData = { ...req.body };
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase();
    }

    voucher = await Voucher.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Cập nhật mã giảm giá thành công',
      data: voucher
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete voucher (admin)
// @route   DELETE /api/vouchers/:id
// @access  Private/Admin
exports.deleteVoucher = async (req, res, next) => {
  try {
    const voucher = await Voucher.findById(req.params.id);

    if (!voucher) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy mã giảm giá'
      });
    }

    await voucher.deleteOne();

    res.json({
      success: true,
      message: 'Xóa mã giảm giá thành công'
    });
  } catch (error) {
    next(error);
  }
};
