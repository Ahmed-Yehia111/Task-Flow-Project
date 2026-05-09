const asyncHandler = require('express-async-handler');
const Project = require('../models/Project');
const Task = require('../models/Task');

// @route   GET /api/projects
// @desc    Get all projects
// @access  Private
exports.getProjects = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20, search } = req.query;
  const skip = (page - 1) * limit;

  let filter = {};

  if (req.user.role === 'employee') {
    filter.members = req.user.id;
  } else if (req.user.role === 'manager') {
    filter.createdBy = req.user.id;
  }

  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  const total = await Project.countDocuments(filter);
  const projects = await Project.find(filter)
    .populate('createdBy', 'name email')
    .populate('members', 'name email avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    count: projects.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    projects,
  });
});

// @route   GET /api/projects/:id
// @desc    Get single project
// @access  Private
exports.getProject = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('members', 'name email avatar');

  if (!project) {
    return res.status(404).json({
      success: false,
      error: 'Project not found',
    });
  }

  // Check authorization
  if (req.user.role === 'employee' && !project.members.some((m) => m._id.equals(req.user.id))) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to view this project',
    });
  }

  const tasks = await Task.find({ project: req.params.id })
    .populate('assignedTo', 'name email avatar')
    .populate('createdBy', 'name email');

  res.status(200).json({
    success: true,
    project,
    tasks,
  });
});

// @route   POST /api/projects
// @desc    Create project (Manager only)
// @access  Private/Manager
exports.createProject = asyncHandler(async (req, res, next) => {
  const { name, description, members, priority } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a project name',
    });
  }

  const project = await Project.create({
    name,
    description,
    createdBy: req.user.id,
    members: members || [],
    priority: priority || 'medium',
  });

  const populatedProject = await project.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'members', select: 'name email avatar' },
  ]);

  res.status(201).json({
    success: true,
    project: populatedProject,
  });
});

// @route   PUT /api/projects/:id
// @desc    Update project (Manager only)
// @access  Private/Manager
exports.updateProject = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      error: 'Project not found',
    });
  }

  // Check authorization
  if (!project.createdBy.equals(req.user.id)) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to update this project',
    });
  }

  const { name, description, members, priority, status } = req.body;

  if (name) project.name = name;
  if (description) project.description = description;
  if (members) project.members = members;
  if (priority) project.priority = priority;
  if (status) project.status = status;

  await project.save();

  const updatedProject = await project.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'members', select: 'name email avatar' },
  ]);

  res.status(200).json({
    success: true,
    project: updatedProject,
  });
});

// @route   DELETE /api/projects/:id
// @desc    Delete project (Manager only)
// @access  Private/Manager
exports.deleteProject = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      error: 'Project not found',
    });
  }

  // Check authorization
  if (!project.createdBy.equals(req.user.id)) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to delete this project',
    });
  }

  // Delete all tasks in project
  await Task.deleteMany({ project: req.params.id });

  await Project.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully',
  });
});

// @route   POST /api/projects/join/:code
// @desc    Join a project using code (Employee only)
// @access  Private
exports.joinProjectByCode = asyncHandler(async (req, res, next) => {
  const { code } = req.params;

  const project = await Project.findOne({ code: code.toUpperCase() })
    .populate('createdBy', 'name email')
    .populate('members', 'name email avatar');

  if (!project) {
    return res.status(404).json({
      success: false,
      error: 'Invalid project code',
    });
  }

  // Check if employee is already a member
  if (project.members.some((m) => m._id.equals(req.user.id))) {
    return res.status(400).json({
      success: false,
      error: 'You are already a member of this project',
    });
  }

  // Add user to project members
  project.members.push(req.user.id);
  await project.save();

  const updatedProject = await Project.findById(project._id)
    .populate('createdBy', 'name email')
    .populate('members', 'name email avatar');

  res.status(200).json({
    success: true,
    message: 'Successfully joined project',
    project: updatedProject,
  });
});

// @route   GET /api/projects/:id/available-members
// @desc    Get members available for task assignment (Manager only)
// @access  Private
exports.getProjectMembers = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      error: 'Project not found',
    });
  }

  // Check authorization - only manager who created project
  if (!project.createdBy.equals(req.user.id)) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to view this project members',
    });
  }

  const members = await Project.findById(req.params.id)
    .select('members')
    .populate('members', 'name email avatar role');

  res.status(200).json({
    success: true,
    members: members.members || [],
  });
});
