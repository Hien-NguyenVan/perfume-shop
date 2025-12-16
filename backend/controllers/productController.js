const Product = require('../models/Product');
const { paginate, paginateResponse } = require('../utils/helpers');
const fs = require('fs');
const path = require('path');

// @desc    Get all distinct brands
// @route   GET /api/products/brands
// @access  Public
exports.getBrands = async (req, res, next) => {
  try {
    const brands = await Product.distinct('brand', { isActive: true, brand: { $ne: null, $ne: '' } });
    // Sắp xếp theo alphabet
    brands.sort((a, b) => a.localeCompare(b, 'vi'));

    res.json({
      success: true,
      data: brands
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const {
      page,
      limit,
      category,
      brand,
      minPrice,
      maxPrice,
      sort,
      active
    } = req.query;

    // Build query
    let query = {};

    // Filter by active status (default to active only for public)
    if (active === 'all') {
      // Show all (admin)
    } else if (active === 'true') {
      query.isActive = true;
    } else if (active === 'false') {
      query.isActive = false;
    } else {
      query.isActive = true;
    }

    // Filter by category (can be single or comma-separated)
    if (category) {
      const categories = category.split(',');
      query.category = categories.length > 1 ? { $in: categories } : category;
    }

    // Filter by brand (can be single or comma-separated)
    if (brand) {
      const brands = brand.split(',');
      query.brand = brands.length > 1 ? { $in: brands } : brand;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Pagination
    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    // Sort options
    let sortOption = { createdAt: -1 }; // Default: newest first
    if (sort) {
      switch (sort) {
        case 'price_asc':
          sortOption = { price: 1 };
          break;
        case 'price_desc':
          sortOption = { price: -1 };
          break;
        case 'name_asc':
          sortOption = { name: 1 };
          break;
        case 'name_desc':
          sortOption = { name: -1 };
          break;
        case 'best_selling':
          sortOption = { sold: -1 };
          break;
        case 'rating':
          sortOption = { rating: -1 };
          break;
      }
    }

    // Execute query
    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(query)
    ]);

    res.json({
      success: true,
      ...paginateResponse(products, total, pageNum, limitNum)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
exports.searchProducts = async (req, res, next) => {
  try {
    const {
      q,
      page,
      limit,
      category,
      minPrice,
      maxPrice,
      brand,
      sort
    } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập từ khóa tìm kiếm'
      });
    }

    const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

    // Search with text index or regex (only name and brand)
    const searchQuery = {
      isActive: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } }
      ]
    };

    // Filter by category (can be single or comma-separated)
    if (category) {
      const categories = category.split(',');
      searchQuery.category = { $in: categories };
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      searchQuery.price = {};
      if (minPrice) searchQuery.price.$gte = Number(minPrice);
      if (maxPrice) searchQuery.price.$lte = Number(maxPrice);
    }

    // Filter by brand (can be single or comma-separated)
    if (brand) {
      const brands = brand.split(',');
      searchQuery.brand = { $in: brands.map(b => new RegExp(`^${b}$`, 'i')) };
    }

    // Sort options
    let sortOption = { rating: -1 }; // Default: highest rating
    if (sort) {
      switch (sort) {
        case 'price_asc':
          sortOption = { price: 1 };
          break;
        case 'price_desc':
          sortOption = { price: -1 };
          break;
        case 'name':
          sortOption = { name: 1 };
          break;
        case 'createdAt':
          sortOption = { createdAt: -1 };
          break;
        case 'rating':
          sortOption = { rating: -1 };
          break;
      }
    }

    const [products, total] = await Promise.all([
      Product.find(searchQuery)
        .populate('category', 'name slug')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(searchQuery)
    ]);

    res.json({
      success: true,
      ...paginateResponse(products, total, pageNum, limitNum)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 8;

    const products = await Product.find({ isActive: true })
      .populate('category', 'name slug')
      .sort({ rating: -1, reviewCount: -1 })
      .limit(limit);

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get best selling products
// @route   GET /api/products/best-sellers
// @access  Public
exports.getBestSellers = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 8;

    const products = await Product.find({ isActive: true, sold: { $gt: 0 } })
      .populate('category', 'name slug')
      .sort({ sold: -1 })
      .limit(limit);

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      salePrice,
      category,
      brand,
      volume,
      stock,
      concentration,
      origin
    } = req.body;

    const productData = {
      name,
      description,
      price,
      salePrice,
      category,
      brand,
      volume,
      stock: stock || 0,
      concentration,
      origin
    };

    // Handle images
    if (req.files && req.files.length > 0) {
      productData.images = req.files.map(file => `/uploads/${file.filename}`);
    }

    const product = await Product.create(productData);
    await product.populate('category', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Tạo sản phẩm thành công',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const updateData = { ...req.body };

    // Xử lý salePrice - nếu rỗng thì set null để xóa giá khuyến mãi
    if (updateData.salePrice === '' || updateData.salePrice === '0') {
      updateData.salePrice = null;
    }

    // Remove non-schema fields
    delete updateData.existingImages;
    delete updateData.deleteImages;
    delete updateData.replaceImages;
    delete updateData.notes;

    // Handle existingImages (images to keep from original)
    let keptImages = [...product.images];
    if (req.body.existingImages) {
      const existingImages = JSON.parse(req.body.existingImages);
      // Find images that were removed
      const imagesToDelete = product.images.filter(img => !existingImages.includes(img));
      // Delete removed images from disk
      imagesToDelete.forEach(image => {
        const imagePath = path.join(__dirname, '..', image);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      });
      keptImages = existingImages;
    }

    // Handle new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);

      // Check if we should replace or append images
      if (req.body.replaceImages === 'true') {
        // Delete old images
        keptImages.forEach(image => {
          const imagePath = path.join(__dirname, '..', image);
          if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
          }
        });
        updateData.images = newImages;
      } else {
        // Append new images to kept images
        updateData.images = [...keptImages, ...newImages];
      }
    } else {
      // No new images, just use kept images
      updateData.images = keptImages;
    }

    // Handle image deletion (legacy support)
    if (req.body.deleteImages) {
      const imagesToDelete = JSON.parse(req.body.deleteImages);
      imagesToDelete.forEach(image => {
        const imagePath = path.join(__dirname, '..', image);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      });
      updateData.images = updateData.images.filter(img => !imagesToDelete.includes(img));
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name slug');

    res.json({
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Delete images
    product.images.forEach(image => {
      const imagePath = path.join(__dirname, '..', image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    });

    await product.deleteOne();

    res.json({
      success: true,
      message: 'Xóa sản phẩm thành công'
    });
  } catch (error) {
    next(error);
  }
};
