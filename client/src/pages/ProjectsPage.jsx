import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Card from '../components/common/Card';
import JoinProjectModal from '../components/common/JoinProjectModal';
import { projectService } from '../services/api';
import { FiPlus, FiArchive, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const ProjectsPage = () => {
  const { isManager } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
  });

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProjects({ limit: 50 });
      setProjects(response.data.projects);
    } catch (error) {
      toast.error('Failed to load projects');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!newProject.name.trim()) {
      toast.error('Project name is required');
      return;
    }

    try {
      await projectService.createProject(newProject);
      toast.success('Project created successfully!');
      setNewProject({ name: '', description: '' });
      setShowModal(false);
      fetchProjects();
    } catch (error) {
      toast.error('Failed to create project');
      console.error(error);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      await projectService.deleteProject(id);
      toast.success('Project deleted successfully!');
      fetchProjects();
    } catch (error) {
      toast.error('Failed to delete project');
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
              <h1 className="text-3xl font-bold text-neutral-900">Projects</h1>
              <p className="text-neutral-600 mt-md">Manage your projects and collaborate with teams</p>
            </div>

            <div className="flex gap-md">
              {!isManager && (
                <Button
                  onClick={() => setShowJoinModal(true)}
                  variant="secondary"
                  size="lg"
                >
                  <FiPlus size={20} />
                  Join Project
                </Button>
              )}
              {isManager && (
                <Button
                  onClick={() => setShowModal(true)}
                  variant="primary"
                  size="lg"
                >
                  <FiPlus size={20} />
                  New Project
                </Button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-3xl">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-md" />
                <p className="text-neutral-600">Loading projects...</p>
              </div>
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-3xl">
              <p className="text-neutral-600 mb-lg">No projects found</p>
              {isManager && (
                <Button onClick={() => setShowModal(true)} variant="primary">
                  <FiPlus size={20} />
                  Create First Project
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
              {projects.map((project) => (
                <Card
                  key={project._id}
                  className="cursor-pointer hover:shadow-lg transition"
                  onClick={() => navigate(`/projects/${project._id}`)}
                >
                  <div className="flex items-start justify-between mb-md">
                    <h3 className="text-lg font-bold text-neutral-900 flex-1">{project.name}</h3>
                    {isManager && (
                      <div className="flex gap-xs">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteProject(project._id);
                          }}
                          className="p-xs rounded-md hover:bg-red-100 text-red-600 transition"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-neutral-600 line-clamp-2 mb-md">{project.description}</p>

                  {isManager && (
                    <div className="mb-md p-sm bg-gray-100 rounded border border-gray-300">
                      <p className="text-xs text-gray-600">Project Code</p>
                      <p className="text-sm font-mono font-bold text-gray-900">{project.code}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-md py-xs rounded-full ${project.priority === 'high' ? 'bg-red-100 text-red-800' : project.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                      {project.priority?.charAt(0).toUpperCase() + project.priority?.slice(1)}
                    </span>
                    <span className="text-xs px-md py-xs rounded-full bg-blue-100 text-blue-800">
                      {project.members?.length} members
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Create Project Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Project"
        size="lg"
      >
        <form onSubmit={handleCreateProject} className="space-y-lg">
          <Input
            label="Project Name"
            value={newProject.name}
            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
            placeholder="Enter project name"
            required
          />

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-xs">
              Description
            </label>
            <textarea
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              placeholder="Project description"
              rows="4"
              className="w-full px-md py-md border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex gap-md">
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
            >
              Create Project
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

      {/* Join Project Modal */}
      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onSuccess={fetchProjects}
      />
    </div>
  );
};

export default ProjectsPage;
