import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Card from '../components/common/Card';
import { taskService } from '../services/api';
import { formatDate, getStatusColor, getPriorityColor } from '../utils/helpers';
import { FiArrowLeft, FiEdit2, FiTrash2, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const TaskDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [editedTask, setEditedTask] = useState({});

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    fetchTask();
  }, [id]);

  const fetchTask = async () => {
    try {
      setLoading(true);
      const response = await taskService.getTask(id);
      setTask(response.data.task);
      setEditedTask(response.data.task);
    } catch (error) {
      toast.error('Failed to load task');
      navigate('/tasks');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    try {
      await taskService.updateTask(id, {
        title: editedTask.title,
        description: editedTask.description,
        status: editedTask.status,
        priority: editedTask.priority,
        deadline: editedTask.deadline,
      });
      toast.success('Task updated successfully!');
      setIsEditing(false);
      fetchTask();
    } catch (error) {
      toast.error('Failed to update task');
      console.error(error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!newComment.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    try {
      await taskService.addComment(id, { text: newComment });
      toast.success('Comment added!');
      setNewComment('');
      fetchTask();
    } catch (error) {
      toast.error('Failed to add comment');
      console.error(error);
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await taskService.deleteTask(id);
      toast.success('Task deleted successfully!');
      navigate('/tasks');
    } catch (error) {
      toast.error('Failed to delete task');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-neutral-50">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        <div className="flex-1 overflow-auto">
          <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-md" />
              <p className="text-neutral-600">Loading task...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex h-screen bg-neutral-50">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        <div className="flex-1 overflow-auto">
          <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-neutral-600 mb-lg">Task not found</p>
            <Button onClick={() => navigate('/tasks')} variant="primary">
              <FiArrowLeft size={20} />
              Back to Tasks
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const canEdit = user?.role === 'manager' || task.createdBy._id === user?.id;

  return (
    <div className="flex h-screen bg-neutral-50">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="flex-1 overflow-auto">
        <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />

        <main className="p-lg lg:p-2xl max-w-4xl mx-auto">
          <Button
            onClick={() => navigate('/tasks')}
            variant="ghost"
            className="mb-lg"
          >
            <FiArrowLeft size={20} />
            Back to Tasks
          </Button>

          {/* Task Header */}
          <div className="flex items-start justify-between mb-2xl">
            <div className="flex-1">
              {isEditing ? (
                <Input
                  value={editedTask.title}
                  onChange={(e) =>
                    setEditedTask({ ...editedTask, title: e.target.value })
                  }
                  className="text-2xl font-bold"
                />
              ) : (
                <h1 className="text-3xl font-bold text-neutral-900">{task.title}</h1>
              )}
            </div>

            {canEdit && (
              <div className="flex gap-md">
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="secondary"
                    size="sm"
                  >
                    <FiEdit2 size={16} />
                    Edit
                  </Button>
                ) : null}
                <Button
                  onClick={handleDeleteTask}
                  variant="danger"
                  size="sm"
                >
                  <FiTrash2 size={16} />
                  Delete
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg mb-2xl">
            {/* Task Details */}
            <div className="lg:col-span-2">
              <Card className="mb-lg">
                <h2 className="text-lg font-bold text-neutral-900 mb-lg">Details</h2>

                {isEditing ? (
                  <div className="space-y-lg">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-xs">
                        Description
                      </label>
                      <textarea
                        value={editedTask.description}
                        onChange={(e) =>
                          setEditedTask({ ...editedTask, description: e.target.value })
                        }
                        rows="6"
                        className="w-full px-md py-md border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-md">
                      <Select
                        label="Status"
                        value={editedTask.status}
                        onChange={(e) =>
                          setEditedTask({ ...editedTask, status: e.target.value })
                        }
                        options={[
                          { value: 'todo', label: 'To Do' },
                          { value: 'in_progress', label: 'In Progress' },
                          { value: 'blocked', label: 'Blocked' },
                          { value: 'done', label: 'Done' },
                        ]}
                      />

                      <Select
                        label="Priority"
                        value={editedTask.priority}
                        onChange={(e) =>
                          setEditedTask({ ...editedTask, priority: e.target.value })
                        }
                        options={[
                          { value: 'low', label: 'Low' },
                          { value: 'medium', label: 'Medium' },
                          { value: 'high', label: 'High' },
                        ]}
                      />
                    </div>

                    <Input
                      label="Deadline"
                      type="date"
                      value={editedTask.deadline?.split('T')[0] || ''}
                      onChange={(e) =>
                        setEditedTask({ ...editedTask, deadline: e.target.value })
                      }
                    />

                    <div className="flex gap-md">
                      <Button
                        onClick={handleSaveChanges}
                        variant="primary"
                        className="flex-1"
                      >
                        Save Changes
                      </Button>
                      <Button
                        onClick={() => {
                          setIsEditing(false);
                          setEditedTask(task);
                        }}
                        variant="secondary"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-lg">
                    <div>
                      <p className="text-neutral-600 text-sm mb-xs">Description</p>
                      <p className="text-neutral-900">{task.description || 'No description'}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-md">
                      <div>
                        <p className="text-neutral-600 text-sm mb-xs">Status</p>
                        <span className={`inline-block text-xs px-md py-xs rounded-full ${getStatusColor(task.status)}`}>
                          {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </span>
                      </div>

                      <div>
                        <p className="text-neutral-600 text-sm mb-xs">Priority</p>
                        <span className={`inline-block text-xs px-md py-xs rounded-full ${getPriorityColor(task.priority)}`}>
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                        </span>
                      </div>
                    </div>

                    {task.deadline && (
                      <div>
                        <p className="text-neutral-600 text-sm mb-xs">Deadline</p>
                        <p className="text-neutral-900">{formatDate(task.deadline)}</p>
                      </div>
                    )}
                  </div>
                )}
              </Card>

              {/* Comments */}
              <Card>
                <h2 className="text-lg font-bold text-neutral-900 mb-lg flex items-center gap-md">
                  <FiMessageSquare size={20} />
                  Comments ({task.comments?.length || 0})
                </h2>

                <form onSubmit={handleAddComment} className="mb-lg">
                  <div className="flex gap-md">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="flex-1 px-md py-md border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <Button type="submit" variant="primary">
                      Post
                    </Button>
                  </div>
                </form>

                <div className="space-y-md">
                  {task.comments && task.comments.length > 0 ? (
                    task.comments.map((comment) => (
                      <div key={comment._id} className="bg-neutral-50 p-md rounded-lg">
                        <div className="flex items-center justify-between mb-xs">
                          <p className="font-semibold text-neutral-900">
                            {comment.user?.name}
                          </p>
                          <p className="text-xs text-neutral-600">
                            {formatDate(comment.createdAt)}
                          </p>
                        </div>
                        <p className="text-neutral-700">{comment.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-neutral-600">No comments yet</p>
                  )}
                </div>
              </Card>
            </div>

            {/* Sidebar Info */}
            <div className="space-y-lg">
              <Card>
                <h3 className="font-bold text-neutral-900 mb-lg">Assigned To</h3>
                {task.assignedTo ? (
                  <div className="flex items-center gap-md">
                    <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold">
                      {task.assignedTo.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-neutral-900">{task.assignedTo.name}</p>
                      <p className="text-sm text-neutral-600">{task.assignedTo.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-neutral-600">Not assigned</p>
                )}
              </Card>

              {task.project && (
                <Card>
                  <h3 className="font-bold text-neutral-900 mb-lg">Project</h3>
                  <p className="text-neutral-900 font-semibold">{task.project.name}</p>
                </Card>
              )}

              <Card>
                <h3 className="font-bold text-neutral-900 mb-lg">Created By</h3>
                <p className="text-neutral-900 font-semibold">{task.createdBy.name}</p>
                <p className="text-sm text-neutral-600">{task.createdBy.email}</p>
              </Card>

              <Card>
                <h3 className="font-bold text-neutral-900 mb-lg">Timeline</h3>
                <div className="space-y-md text-sm">
                  <div>
                    <p className="text-neutral-600">Created</p>
                    <p className="text-neutral-900">{formatDate(task.createdAt)}</p>
                  </div>
                  {task.completedAt && (
                    <div>
                      <p className="text-neutral-600">Completed</p>
                      <p className="text-neutral-900">{formatDate(task.completedAt)}</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TaskDetailsPage;
