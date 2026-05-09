import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import TaskCard from '../components/common/TaskCard';
import { projectService } from '../services/api';
import { FiArrowLeft, FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const ProjectDetailsPage = () => {
  const { id } = useParams();
  const { user, isManager } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProject(id);
      setProject(response.data.project);
      setTasks(response.data.tasks || []);
    } catch (error) {
      toast.error('Failed to load project');
      navigate('/projects');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Are you sure you want to delete this project? All tasks will be deleted.')) {
      return;
    }

    try {
      await projectService.deleteProject(id);
      toast.success('Project deleted successfully!');
      navigate('/projects');
    } catch (error) {
      toast.error('Failed to delete project');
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
              <p className="text-neutral-600">Loading project...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex h-screen bg-neutral-50">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        <div className="flex-1 overflow-auto">
          <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-neutral-600 mb-lg">Project not found</p>
            <Button onClick={() => navigate('/projects')} variant="primary">
              <FiArrowLeft size={20} />
              Back to Projects
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-neutral-50">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="flex-1 overflow-auto">
        <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />

        <main className="p-lg lg:p-2xl">
          <Button
            onClick={() => navigate('/projects')}
            variant="ghost"
            className="mb-lg"
          >
            <FiArrowLeft size={20} />
            Back to Projects
          </Button>

          <div className="flex items-start justify-between mb-2xl">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">{project.name}</h1>
              <p className="text-neutral-600 mt-md">{project.description}</p>
            </div>

            {isManager && (
              <div className="flex gap-md">
                <Button variant="secondary" size="sm">
                  <FiEdit2 size={16} />
                  Edit
                </Button>
                <Button
                  onClick={handleDeleteProject}
                  variant="danger"
                  size="sm"
                >
                  <FiTrash2 size={16} />
                  Delete
                </Button>
              </div>
            )}
          </div>

          {/* Project Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg mb-2xl">
            <Card>
              <p className="text-neutral-600 text-sm mb-md">Status</p>
              <p className="text-lg font-bold text-neutral-900 capitalize">{project.status}</p>
            </Card>
            <Card>
              <p className="text-neutral-600 text-sm mb-md">Priority</p>
              <p className="text-lg font-bold text-neutral-900 capitalize">{project.priority}</p>
            </Card>
            <Card>
              <p className="text-neutral-600 text-sm mb-md">Team Members</p>
              <p className="text-lg font-bold text-neutral-900">{project.members?.length || 0}</p>
            </Card>
          </div>

          {/* Team Members */}
          <Card className="mb-2xl">
            <h2 className="text-lg font-bold text-neutral-900 mb-lg">Team Members</h2>
            {project.members && project.members.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
                {project.members.map((member) => (
                  <div key={member._id} className="flex items-center gap-md p-md bg-neutral-50 rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold">
                      {member.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-neutral-900">{member.name}</p>
                      <p className="text-sm text-neutral-600">{member.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neutral-600">No team members assigned</p>
            )}
          </Card>

          {/* Project Tasks */}
          <div className="mb-2xl">
            <div className="flex items-center justify-between mb-lg">
              <h2 className="text-2xl font-bold text-neutral-900">Project Tasks</h2>
              <Button
                onClick={() => navigate(`/tasks?project=${id}`)}
                variant="primary"
              >
                <FiPlus size={20} />
                New Task
              </Button>
            </div>

            {tasks && tasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onClick={() => navigate(`/tasks/${task._id}`)}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <p className="text-neutral-600 text-center py-lg">No tasks in this project</p>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProjectDetailsPage;
