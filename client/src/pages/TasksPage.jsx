import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import TaskCard from '../components/common/TaskCard';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import { taskService, projectService } from '../services/api';
import { FiPlus, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const TasksPage = () => {
  const { user, isManager } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [projects, setProjects] = useState([]);
  const [projectMembers, setProjectMembers] = useState([]);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    sortBy: 'createdAt',
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    deadline: '',
    project: '',
    assignedTo: '',
  });

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleModalOpen = async () => {
    if (isManager) {
      try {
        const response = await projectService.getProjects({ limit: 100 });
        setProjects(response.data.projects);
      } catch (error) {
        console.error('Failed to load projects', error);
      }
    }
    setShowModal(true);
  };

  const handleProjectSelect = async (projectId) => {
    setNewTask({ ...newTask, project: projectId, assignedTo: '' });
    setProjectMembers([]);

    if (projectId) {
      try {
        const response = await projectService.getProjectMembers(projectId);
        setProjectMembers(response.data.members);
      } catch (error) {
        console.error('Failed to load project members', error);
      }
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const queryParams = {
        ...filters,
        page: 1,
        limit: 50,
      };

      const response = await taskService.getTasks(queryParams);
      setTasks(response.data.tasks);
    } catch (error) {
      toast.error('Failed to load tasks');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!newTask.title.trim()) {
      toast.error('Task title is required');
      return;
    }

    try {
      const taskData = {
        ...newTask,
        assignedTo: newTask.assignedTo || null,
        deadline: newTask.deadline || null,
      };
      await taskService.createTask(taskData);
      toast.success('Task created successfully!');
      setNewTask({
        title: '',
        description: '',
        priority: 'medium',
        deadline: '',
        project: '',
        assignedTo: '',
      });
      setShowModal(false);
      fetchTasks();
    } catch (error) {
      toast.error('Failed to create task');
      console.error(error);
    }
  };

  return (
    <div className="flex h-screen bg-neutral-50">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="flex-1 overflow-auto">
        <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />

        <main className="p-lg lg:p-2xl">
          <div className="flex items-center justify-between mb-2xl">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Tasks</h1>
              <p className="text-neutral-600 mt-md">Manage your tasks and track progress</p>
            </div>

            {(isManager || user?.role === 'employee') && (
              <Button
                onClick={handleModalOpen}
                variant="primary"
                size="lg"
              >
                <FiPlus size={20} />
                New Task
              </Button>
            )}
          </div>

          {/* Filters */}
          <div className="bg-white p-lg rounded-lg border border-neutral-200 mb-lg">
            <div className="flex items-center gap-md mb-lg">
              <FiFilter size={20} className="text-neutral-600" />
              <h2 className="font-semibold text-neutral-900">Filters</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
              <Select
                label="Status"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'todo', label: 'To Do' },
                  { value: 'in_progress', label: 'In Progress' },
                  { value: 'blocked', label: 'Blocked' },
                  { value: 'done', label: 'Done' },
                ]}
              />

              <Select
                label="Priority"
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                options={[
                  { value: '', label: 'All Priorities' },
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                ]}
              />

              <Select
                label="Sort By"
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                options={[
                  { value: 'createdAt', label: 'Newest' },
                  { value: 'deadline', label: 'Deadline' },
                  { value: 'priority', label: 'Priority' },
                ]}
              />
            </div>
          </div>

          {/* Tasks Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-3xl">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-md" />
                <p className="text-neutral-600">Loading tasks...</p>
              </div>
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-3xl">
              <p className="text-neutral-600 mb-lg">No tasks found</p>
              <Button onClick={handleModalOpen} variant="primary">
                <FiPlus size={20} />
                Create First Task
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onClick={() => navigate(`/tasks/${task._id}`)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Create Task Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Task"
        size="lg"
      >
        <form onSubmit={handleCreateTask} className="space-y-lg">
          <Input
            label="Task Title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            placeholder="Enter task title"
            required
          />

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-xs">
              Description
            </label>
            <textarea
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              placeholder="Task description"
              rows="4"
              className="w-full px-md py-md border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {isManager && (
            <Select
              label="Project"
              value={newTask.project}
              onChange={(e) => handleProjectSelect(e.target.value)}
              options={[
                { value: '', label: 'Select a project' },
                ...projects.map((p) => ({ value: p._id, label: p.name })),
              ]}
            />
          )}

          {isManager && newTask.project && projectMembers.length > 0 && (
            <Select
              label="Assign To"
              value={newTask.assignedTo}
              onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
              options={[
                { value: '', label: 'Select an employee' },
                ...projectMembers.map((member) => ({ value: member._id, label: member.name })),
              ]}
            />
          )}

          <div className="grid grid-cols-2 gap-md">
            <Select
              label="Priority"
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
            />

            <Input
              label="Deadline"
              type="date"
              value={newTask.deadline}
              onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
            />
          </div>

          <div className="flex gap-md">
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
            >
              Create Task
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TasksPage;
