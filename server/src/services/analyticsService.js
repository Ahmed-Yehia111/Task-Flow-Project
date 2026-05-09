const Task = require('../models/Task');
const User = require('../models/User');
const Project = require('../models/Project');

// Update overdue tasks automatically
const updateOverdueTasks = async () => {
  try {
    const now = new Date();
    await Task.updateMany(
      {
        deadline: { $lt: now },
        status: { $ne: 'done' },
      },
      { overdue: true }
    );
  } catch (error) {
    console.error('Error updating overdue tasks:', error);
  }
};

// Get user analytics
const getUserAnalytics = async (userId) => {
  try {
    const tasks = await Task.find({ assignedTo: userId });
    const completedTasks = tasks.filter((t) => t.status === 'done');
    const overdueTasks = tasks.filter((t) => t.overdue && t.status !== 'done');

    const completionPercentage =
      tasks.length > 0 ? ((completedTasks.length / tasks.length) * 100).toFixed(2) : 0;

    return {
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      overdueTasks: overdueTasks.length,
      inProgressTasks: tasks.filter((t) => t.status === 'in_progress').length,
      completionPercentage,
    };
  } catch (error) {
    console.error('Error getting user analytics:', error);
    return null;
  }
};

// Get manager analytics
const getManagerAnalytics = async (managerId) => {
  try {
    const projects = await Project.find({ createdBy: managerId });
    const projectIds = projects.map((p) => p._id);

    const tasks = await Task.find({
      $or: [
        { createdBy: managerId },
        { project: { $in: projectIds } },
      ],
    }).populate('assignedTo');

    const employees = await User.find({ role: 'employee' });
    const employeeAnalytics = [];

    for (const employee of employees) {
      const employeeTasks = tasks.filter((t) => t.assignedTo?._id.equals(employee._id));
      const completedTasks = employeeTasks.filter((t) => t.status === 'done');
      const completionPercentage =
        employeeTasks.length > 0 ? ((completedTasks.length / employeeTasks.length) * 100).toFixed(2) : 0;

      employeeAnalytics.push({
        employee: employee.name,
        totalTasks: employeeTasks.length,
        completedTasks: completedTasks.length,
        completionPercentage,
        overdueTasks: employeeTasks.filter((t) => t.overdue && t.status !== 'done').length,
      });
    }

    const completedTasks = tasks.filter((t) => t.status === 'done');
    const overdueTasks = tasks.filter((t) => t.overdue && t.status !== 'done');

    return {
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      overdueTasks: overdueTasks.length,
      totalProjects: projects.length,
      employeeAnalytics,
      completionPercentage:
        tasks.length > 0 ? ((completedTasks.length / tasks.length) * 100).toFixed(2) : 0,
    };
  } catch (error) {
    console.error('Error getting manager analytics:', error);
    return null;
  }
};

module.exports = {
  updateOverdueTasks,
  getUserAnalytics,
  getManagerAnalytics,
};
