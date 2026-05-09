const asyncHandler = require('express-async-handler');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { buildFilter, buildSort } = require('../utils/filters');

// @route   GET /api/tasks
// @desc    Get all tasks (with filtering, sorting, pagination)
// @access  Private
exports.getTasks = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20, ...queryParams } = req.query;
  const skip = (page - 1) * limit;

  // Build filter based on user role
  let filter = buildFilter(queryParams);

  if (req.user.role === 'employee') {
    filter.assignedTo = req.user.id;
  } else if (req.user.role === 'manager') {
    // Managers can see all tasks they created or tasks in their projects
    const managerProjects = await Project.find({ createdBy: req.user.id });
    const projectIds = managerProjects.map((p) => p._id);

    filter.$or = [
      { createdBy: req.user.id },
      { project: { $in: projectIds } },
    ];
  }

  const sort = buildSort(queryParams);
  const total = await Task.countDocuments(filter);
  const tasks = await Task.find(filter)
    .populate('assignedTo', 'name email avatar')
    .populate('createdBy', 'name email')
    .populate('project', 'name')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    count: tasks.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    tasks,
  });
});

// @route   GET /api/tasks/:id
// @desc    Get single task
// @access  Private
exports.getTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email avatar')
    .populate('createdBy', 'name email')
    .populate('project', 'name')
    .populate('comments.user', 'name email avatar');

  if (!task) {
    return res.status(404).json({
      success: false,
      error: 'Task not found',
    });
  }

  // Check authorization
  if (req.user.role === 'employee' && !task.assignedTo.equals(req.user.id) && !task.createdBy.equals(req.user.id)) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to view this task',
    });
  }

  res.status(200).json({
    success: true,
    task,
  });
});

// @route   POST /api/tasks
// @desc    Create task
// @access  Private
exports.createTask = asyncHandler(async (req, res, next) => {
  const { title, description, priority, deadline, project, assignedTo, isPrivate } = req.body;

  if (!title) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a task title',
    });
  }

  // Only managers can assign tasks to others
  let taskAssignedTo = assignedTo || null;
  if (req.user.role === 'employee') {
    taskAssignedTo = req.user.id;
  }

  const task = await Task.create({
    title,
    description,
    priority: priority || 'medium',
    deadline: deadline || null,
    project: project || null,
    assignedTo: taskAssignedTo,
    createdBy: req.user.id,
    isPrivate: isPrivate || false,
  });

  const populatedTask = await task.populate([
    { path: 'assignedTo', select: 'name email avatar' },
    { path: 'createdBy', select: 'name email' },
    { path: 'project', select: 'name' },
  ]);

  res.status(201).json({
    success: true,
    task: populatedTask,
  });
});

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
exports.updateTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      error: 'Task not found',
    });
  }

  // Check authorization - employees can only update status
  if (req.user.role === 'employee') {
    if (!task.assignedTo.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this task',
      });
    }

    // Employees can only update status
    if (req.body.status) {
      task.status = req.body.status;
      if (req.body.status === 'done') {
        task.completedAt = new Date();
      }
    }
  } else {
    // Managers can update any field except they cannot change createdBy
    const { createdBy, ...updateData } = req.body;
    Object.assign(task, updateData);
  }

  await task.save();

  const updatedTask = await task.populate([
    { path: 'assignedTo', select: 'name email avatar' },
    { path: 'createdBy', select: 'name email' },
    { path: 'project', select: 'name' },
  ]);

  res.status(200).json({
    success: true,
    task: updatedTask,
  });
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
exports.deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      error: 'Task not found',
    });
  }

  // Check authorization - only creators or managers can delete
  if (req.user.role === 'employee' && !task.createdBy.equals(req.user.id)) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to delete this task',
    });
  }

  await Task.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});

// @route   POST /api/tasks/:id/comments
// @desc    Add comment to task
// @access  Private
exports.addComment = asyncHandler(async (req, res, next) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({
      success: false,
      error: 'Please provide comment text',
    });
  }

  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      error: 'Task not found',
    });
  }

  task.comments.push({
    user: req.user.id,
    text,
  });

  await task.save();

  const updatedTask = await task.populate([
    { path: 'assignedTo', select: 'name email avatar' },
    { path: 'createdBy', select: 'name email' },
    { path: 'project', select: 'name' },
    { path: 'comments.user', select: 'name email avatar' },
  ]);

  res.status(201).json({
    success: true,
    task: updatedTask,
  });
});
