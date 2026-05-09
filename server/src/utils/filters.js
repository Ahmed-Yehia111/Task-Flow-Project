const buildFilter = (query) => {
  const filter = {};

  // Status filter
  if (query.status) {
    filter.status = query.status;
  }

  // Priority filter
  if (query.priority) {
    filter.priority = query.priority;
  }

  // Project filter
  if (query.project) {
    filter.project = query.project;
  }

  // Assigned user filter
  if (query.assignedTo) {
    filter.assignedTo = query.assignedTo;
  }

  // Overdue filter
  if (query.overdue === 'true') {
    filter.overdue = true;
  }

  // Search filter
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
      { tags: { $in: [new RegExp(query.search, 'i')] } },
    ];
  }

  // Date range filter
  if (query.startDate || query.endDate) {
    filter.deadline = {};
    if (query.startDate) {
      filter.deadline.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      filter.deadline.$lte = new Date(query.endDate);
    }
  }

  return filter;
};

const buildSort = (query) => {
  let sort = { createdAt: -1 };

  if (query.sortBy) {
    switch (query.sortBy) {
      case 'deadline':
        sort = { deadline: 1 };
        break;
      case 'priority':
        sort = { priority: -1 };
        break;
      case 'status':
        sort = { status: 1 };
        break;
      case 'createdAt':
        sort = { createdAt: -1 };
        break;
      default:
        sort = { createdAt: -1 };
    }
  }

  return sort;
};

module.exports = {
  buildFilter,
  buildSort,
};
