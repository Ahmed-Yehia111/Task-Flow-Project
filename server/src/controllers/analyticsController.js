const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { getUserAnalytics, getManagerAnalytics } = require('../services/analyticsService');

// @route   GET /api/users
// @desc    Get all users (Manager only)
// @access  Private/Manager
exports.getUsers = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const skip = (page - 1) * limit;

  let filter = { isActive: true };

  if (role) {
    filter.role = role;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    users,
  });
});

// @route   GET /api/users/:id
// @desc    Get single user
// @access  Private
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found',
    });
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// @route   GET /api/analytics/personal
// @desc    Get personal analytics
// @access  Private
exports.getPersonalAnalytics = asyncHandler(async (req, res, next) => {
  const analytics = await getUserAnalytics(req.user.id);

  if (!analytics) {
    return res.status(500).json({
      success: false,
      error: 'Error fetching analytics',
    });
  }

  res.status(200).json({
    success: true,
    analytics,
  });
});

// @route   GET /api/analytics/manager
// @desc    Get manager analytics
// @access  Private/Manager
exports.getManagerAnalytics = asyncHandler(async (req, res, next) => {
  const analytics = await getManagerAnalytics(req.user.id);

  if (!analytics) {
    return res.status(500).json({
      success: false,
      error: 'Error fetching analytics',
    });
  }

  res.status(200).json({
    success: true,
    analytics,
  });
});
