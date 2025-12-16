const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// @desc    Get user's wishlist
// @route   GET /api/wishlist
// @access  Private
exports.getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id })
      .populate({
        path: 'products',
        select: 'name slug images price salePrice rating reviewCount stock isActive',
        match: { isActive: true }
      });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [] });
    }

    // Filter out null products (inactive ones)
    wishlist.products = wishlist.products.filter(p => p !== null);

    res.json({
      success: true,
      data: wishlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to wishlist
// @route   POST /api/wishlist
// @access  Private
exports.addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Sản phẩm không tồn tại'
      });
    }

    // Get or create wishlist
    let wishlist = await Wishlist.getOrCreate(req.user._id);

    // Check if already in wishlist
    if (wishlist.hasProduct(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Sản phẩm đã có trong danh sách yêu thích'
      });
    }

    await wishlist.addProduct(productId);
    await wishlist.populate({
      path: 'products',
      select: 'name slug images price salePrice rating reviewCount stock isActive',
      match: { isActive: true }
    });

    res.json({
      success: true,
      message: 'Đã thêm vào danh sách yêu thích',
      data: wishlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Danh sách yêu thích trống'
      });
    }

    await wishlist.removeProduct(productId);
    await wishlist.populate({
      path: 'products',
      select: 'name slug images price salePrice rating reviewCount stock isActive',
      match: { isActive: true }
    });

    res.json({
      success: true,
      message: 'Đã xóa khỏi danh sách yêu thích',
      data: wishlist
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if product is in wishlist
// @route   GET /api/wishlist/check/:productId
// @access  Private
exports.checkWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    const inWishlist = wishlist ? wishlist.hasProduct(productId) : false;

    res.json({
      success: true,
      inWishlist
    });
  } catch (error) {
    next(error);
  }
};
