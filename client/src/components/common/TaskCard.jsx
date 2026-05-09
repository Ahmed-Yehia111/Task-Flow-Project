import React from 'react';
import { getStatusColor, getPriorityColor, getStatusLabel } from '../../utils/helpers';

export const TaskCard = ({ task, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white p-lg rounded-lg border border-neutral-200 hover:shadow-md hover:border-primary-300 transition cursor-pointer"
    >
      <div className="flex items-start justify-between mb-md">
        <h3 className="font-semibold text-neutral-900 flex-1 line-clamp-2">{task.title}</h3>
        <span className={`text-xs px-md py-xs rounded-full whitespace-nowrap ml-md ${getPriorityColor(task.priority)}`}>
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>
      </div>

      <p className="text-sm text-neutral-600 line-clamp-2 mb-md">{task.description}</p>

      <div className="flex items-center justify-between">
        <span className={`text-xs px-md py-xs rounded-full ${getStatusColor(task.status)}`}>
          {getStatusLabel(task.status)}
        </span>
        {task.assignedTo && (
          <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">
            {task.assignedTo.name?.[0]?.toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
