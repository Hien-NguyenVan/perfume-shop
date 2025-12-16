const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');
const Voucher = require('../models/Voucher');

// @desc    Get overview statistics
// @route   GET /api/admin/stats/overview
// @access  Private/Admin
exports.getOverview = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalProducts,
      totalUsers,
      totalOrders,
      totalRevenue,
      todayOrders,
      todayRevenue,
      monthOrders,
      monthRevenue,
      pendingOrders
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'user' }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: today }, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.countDocuments({ createdAt: { $gte: thisMonth } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: thisMonth }, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.countDocuments({ status: 'pending' })
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        totalUsers,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        todayOrders,
        todayRevenue: todayRevenue[0]?.total || 0,
        monthOrders,
        monthRevenue: monthRevenue[0]?.total || 0,
        pendingOrders
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue statistics
// @route   GET /api/admin/stats/revenue
// @access  Private/Admin
exports.getRevenue = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;

    let startDate;
    let groupBy;
    const now = new Date();

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
    }

    const revenueData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: 'delivered'
        }
      },
      {
        $group: {
          _id: groupBy,
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get comparison with previous period
    let prevStartDate;
    switch (period) {
      case 'week':
        prevStartDate = new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        prevStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        break;
      case 'year':
        prevStartDate = new Date(now.getFullYear() - 1, 0, 1);
        break;
    }

    const [currentTotal, previousTotal] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: startDate }, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: prevStartDate, $lt: startDate }, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);

    const current = currentTotal[0]?.total || 0;
    const previous = previousTotal[0]?.total || 0;
    const growth = previous > 0 ? ((current - previous) / previous * 100).toFixed(1) : 0;

    res.json({
      success: true,
      data: {
        chartData: revenueData,
        summary: {
          current,
          previous,
          growth: parseFloat(growth)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get best selling products
// @route   GET /api/admin/stats/best-sellers
// @access  Private/Admin
exports.getBestSellers = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const bestSellers = await Product.find({ sold: { $gt: 0 } })
      .select('name images price salePrice sold stock')
      .sort({ sold: -1 })
      .limit(parseInt(limit));

    // Also get by order items for more accurate data
    const topFromOrders = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: '$product._id',
          name: '$product.name',
          images: '$product.images',
          price: '$product.price',
          salePrice: '$product.salePrice',
          totalSold: 1,
          totalRevenue: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        byProductSold: bestSellers,
        byOrderData: topFromOrders
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders by status
// @route   GET /api/admin/stats/orders-by-status
// @access  Private/Admin
exports.getOrdersByStatus = async (req, res, next) => {
  try {
    const ordersByStatus = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Convert to object
    const statusCounts = {
      pending: 0,
      confirmed: 0,
      shipping: 0,
      delivered: 0,
      cancelled: 0
    };

    ordersByStatus.forEach(item => {
      statusCounts[item._id] = item.count;
    });

    res.json({
      success: true,
      data: statusCounts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent orders
// @route   GET /api/admin/stats/recent-orders
// @access  Private/Admin
exports.getRecentOrders = async (req, res, next) => {
  try {
    const { limit = 5 } = req.query;

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: recentOrders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue by category
// @route   GET /api/admin/stats/revenue-by-category
// @access  Private/Admin
exports.getRevenueByCategory = async (req, res, next) => {
  try {
    const revenueByCategory = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$category._id',
          categoryName: { $first: '$category.name' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          totalSold: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    res.json({
      success: true,
      data: revenueByCategory
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue by brand
// @route   GET /api/admin/stats/revenue-by-brand
// @access  Private/Admin
exports.getRevenueByBrand = async (req, res, next) => {
  try {
    const revenueByBrand = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $group: {
          _id: '$product.brand',
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          totalSold: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: revenueByBrand
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get alerts (low stock, long pending, cancelled)
// @route   GET /api/admin/stats/alerts
// @access  Private/Admin
exports.getAlerts = async (req, res, next) => {
  try {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [lowStockProducts, longPendingOrders, recentCancelledOrders, outOfStockProducts] = await Promise.all([
      // Sản phẩm sắp hết hàng (còn 1-10)
      Product.find({ stock: { $gt: 0, $lte: 10 }, isActive: true })
        .select('name images stock')
        .sort({ stock: 1 })
        .limit(10),
      // Đơn hàng chờ xử lý quá 3 ngày
      Order.find({ status: 'pending', createdAt: { $lte: threeDaysAgo } })
        .select('orderCode total createdAt shippingAddress')
        .sort({ createdAt: 1 })
        .limit(10),
      // Đơn hàng bị hủy trong 30 ngày
      Order.countDocuments({ status: 'cancelled', updatedAt: { $gte: thirtyDaysAgo } }),
      // Sản phẩm hết hàng
      Product.countDocuments({ stock: 0, isActive: true })
    ]);

    res.json({
      success: true,
      data: {
        lowStockProducts,
        lowStockCount: lowStockProducts.length,
        longPendingOrders,
        longPendingCount: longPendingOrders.length,
        recentCancelledOrders,
        outOfStockProducts
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer statistics
// @route   GET /api/admin/stats/customers
// @access  Private/Admin
exports.getCustomerStats = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [totalCustomers, newCustomers, customersWithOrders, topCustomers] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', createdAt: { $gte: thirtyDaysAgo } }),
      Order.distinct('user'),
      Order.aggregate([
        { $match: { status: 'delivered' } },
        {
          $group: {
            _id: '$user',
            totalSpent: { $sum: '$total' },
            orderCount: { $sum: 1 }
          }
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        {
          $project: {
            _id: '$user._id',
            name: '$user.name',
            email: '$user.email',
            totalSpent: 1,
            orderCount: 1
          }
        }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalCustomers,
        newCustomers,
        returningCustomers: customersWithOrders.length,
        topCustomers
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get slow selling products
// @route   GET /api/admin/stats/slow-products
// @access  Private/Admin
exports.getSlowProducts = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    // Sản phẩm tồn kho nhiều nhưng bán chậm
    const slowProducts = await Product.find({ isActive: true, stock: { $gt: 10 } })
      .select('name images stock sold price')
      .sort({ sold: 1, stock: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: slowProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get voucher statistics
// @route   GET /api/admin/stats/vouchers
// @access  Private/Admin
exports.getVoucherStats = async (req, res, next) => {
  try {

    const [totalVouchers, activeVouchers, voucherUsage] = await Promise.all([
      Voucher.countDocuments(),
      Voucher.countDocuments({ isActive: true, endDate: { $gte: new Date() } }),
      Order.aggregate([
        { $match: { voucher: { $exists: true, $ne: null } } },
        {
          $group: {
            _id: '$voucher',
            usageCount: { $sum: 1 },
            totalDiscount: { $sum: '$discount' }
          }
        },
        {
          $lookup: {
            from: 'vouchers',
            localField: '_id',
            foreignField: '_id',
            as: 'voucher'
          }
        },
        { $unwind: '$voucher' },
        {
          $project: {
            code: '$voucher.code',
            usageCount: 1,
            totalDiscount: 1
          }
        },
        { $sort: { usageCount: -1 } },
        { $limit: 10 }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalVouchers,
        activeVouchers,
        topVouchers: voucherUsage
      }
    });
  } catch (error) {
    next(error);
  }
};
