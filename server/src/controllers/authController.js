const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

// @route   POST /api/auth/register
// @desc    Register a user
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  // Validate
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide name, email and password',
    });
  }

  // Check if user exists
  let user = await User.findOne({ email });

  if (user) {
    return res.status(400).json({
      success: false,
      error: 'Email already in use',
    });
  }

  // Create user
  user = await User.create({
    name,
    email,
    password,
    role: role || 'employee',
  });

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate email & password
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide an email and password',
    });
  }

  // Check for user
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials',
    });
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials',
    });
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// @route   POST /api/auth/google
// @desc    Google OAuth login
// @access  Public
exports.googleLogin = asyncHandler(async (req, res, next) => {
  const { email, name, googleId, avatar } = req.body;

  if (!email || !googleId) {
    return res.status(400).json({
      success: false,
      error: 'Please provide email and googleId',
    });
  }

  let user = await User.findOne({ $or: [{ email }, { googleId }] });

  if (!user) {
    user = await User.create({
      name,
      email,
      googleId,
      avatar,
      role: 'employee',
    });
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// @route   GET /api/auth/me
// @desc    Get current logged-in user
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user,
  });
});

// @route   PUT /api/auth/update
// @desc    Update user profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const { name, avatar, department } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, avatar, department },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    user,
  });
});
