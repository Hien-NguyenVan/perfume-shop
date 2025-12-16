const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { paginate, paginateResponse } = require('../utils/helpers');

// @desc    Get reviewable products from an order
// @route   GET /api/reviews/order/:orderId/reviewable
// @access  Private
exports.getReviewableProducts = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    // Check ownership
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền truy cập đơn hàng này'
      });
    }

    // Only delivered orders can be reviewed
    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể đánh giá đơn hàng đã giao'
      });
    }

    // Get product IDs from order
    const productIds = order.items.map(item => item.product);

    // Check which products have been reviewed by this user
    const existingReviews = await Review.find({
      product: { $in: productIds },
      user: req.user._id
    }).select('product');

    const reviewedProductIds = existingReviews.map(r => r.product.toString());

    // Mark which items can be reviewed
    const itemsWithReviewStatus = order.items.map(item => ({
      product: item.product,
      name: item.name,
      image: item.image,
      canReview: !reviewedProductIds.includes(item.product.toString()),
      hasReviewed: reviewedProductIds.includes(item.product.toString())
    }));

    res.json({
      success: true,
      data: itemsWithReviewStatus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res, next) => {
  try {
    const { page, limit, rating } = req.query;
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    let query = { product: req.params.productId };

    if (rating) {
      query.rating = parseInt(rating);
    }

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('user', 'name avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Review.countDocuments(query)
    ]);

    // Get rating distribution
    const ratingStats = await Review.aggregate([
      { $match: { product: require('mongoose').Types.ObjectId.createFromHexString(req.params.productId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ]);

    res.json({
      success: true,
      ratingStats,
      ...paginateResponse(reviews, total, pageNum, limitNum)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create review
// @route   POST /api/reviews/product/:productId
// @access  Private
exports.createReview = async (req, res, next) => {
  try {
    const { rating, comment, orderId } = req.body;
    const productId = req.params.productId;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Check if user has already reviewed this product
    const existingReview = await Review.findOne({
      product: productId,
      user: req.user._id
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Bạn đã đánh giá sản phẩm này rồi'
      });
    }

    // Check if user has purchased this product and order is delivered
    const deliveredOrder = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      'items.product': productId,
      status: 'delivered'
    });

    if (!deliveredOrder) {
      return res.status(400).json({
        success: false,
        message: 'Bạn chỉ có thể đánh giá sản phẩm sau khi đã nhận hàng'
      });
    }

    const reviewData = {
      product: productId,
      user: req.user._id,
      rating,
      comment,
      isVerified: true,
      order: deliveredOrder._id
    };

    // Handle images
    if (req.files && req.files.length > 0) {
      reviewData.images = req.files.map(file => `/uploads/${file.filename}`);
    }

    const review = await Review.create(reviewData);
    await review.populate('user', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Đánh giá thành công',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
exports.updateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    let review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đánh giá'
      });
    }

    // Check ownership
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền sửa đánh giá này'
      });
    }

    const updateData = {};
    if (rating) updateData.rating = rating;
    if (comment !== undefined) updateData.comment = comment;

    // Handle new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);
      updateData.images = [...review.images, ...newImages];
    }

    review = await Review.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'name avatar');

    res.json({
      success: true,
      message: 'Cập nhật đánh giá thành công',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đánh giá'
      });
    }

    // Check ownership (or admin)
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền xóa đánh giá này'
      });
    }

    await review.deleteOne();

    res.json({
      success: true,
      message: 'Xóa đánh giá thành công'
    });
  } catch (error) {
    next(error);
  }
};
