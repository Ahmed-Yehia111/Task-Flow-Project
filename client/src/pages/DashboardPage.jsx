import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import { formatDate } from '../utils/helpers';
import { analyticsService, taskService } from '../services/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Card from '../components/common/Card';
import toast from 'react-hot-toast';

export const DashboardPage = () => {
  const { user, isManager } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let analyticsData;

        if (isManager) {
          const response = await analyticsService.getManagerAnalytics();
          analyticsData = response.data.analytics;
        } else {
          const response = await analyticsService.getPersonalAnalytics();
          analyticsData = response.data.analytics;
        }

        setAnalytics(analyticsData);

        // Fetch recent tasks
        const tasksResponse = await taskService.getTasks({ limit: 5 });
        setRecentTasks(tasksResponse.data.tasks);
      } catch (error) {
        toast.error('Failed to load dashboard data');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isManager]);

  const StatCard = ({ title, value, icon: Icon, color = 'primary' }) => {
    const colorClasses = {
      primary: 'bg-primary-100 text-primary-600',
      success: 'bg-green-100 text-green-600',
      warning: 'bg-yellow-100 text-yellow-600',
      danger: 'bg-red-100 text-red-600',
    };

    return (
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-neutral-600 text-sm">{title}</p>
            <p className="text-3xl font-bold text-neutral-900 mt-md">{value}</p>
          </div>
          {Icon && (
            <div className={`p-lg rounded-lg ${colorClasses[color]}`}>
              <Icon size={24} />
            </div>
          )}
        </div>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-md" />
          <p className="text-neutral-600">Loading dashboard...</p>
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
          <div className="mb-2xl">
            <h1 className="text-3xl font-bold text-neutral-900">Welcome back, {user?.name}!</h1>
            <p className="text-neutral-600 mt-md">Here's your task overview</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg mb-2xl">
            {isManager ? (
              <>
                <StatCard title="Total Projects" value={analytics?.totalProjects} color="primary" />
                <StatCard title="Total Tasks" value={analytics?.totalTasks} color="warning" />
                <StatCard title="Completed Tasks" value={analytics?.completedTasks} color="success" />
                <StatCard title="Overdue Tasks" value={analytics?.overdueTasks} color="danger" />
              </>
            ) : (
              <>
                <StatCard title="Total Tasks" value={analytics?.totalTasks} color="primary" />
                <StatCard title="Completed Tasks" value={analytics?.completedTasks} color="success" />
                <StatCard title="In Progress" value={analytics?.inProgressTasks} color="warning" />
                <StatCard title="Overdue Tasks" value={analytics?.overdueTasks} color="danger" />
              </>
            )}
          </div>

          {/* Main Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg mb-2xl">
            <Card className="lg:col-span-2">
              <h2 className="text-lg font-bold text-neutral-900 mb-lg">Completion Rate</h2>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Completed', value: analytics?.completedTasks || 0 },
                        { name: 'Pending', value: (analytics?.totalTasks || 0) - (analytics?.completedTasks || 0) },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#ef4444" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-bold text-neutral-900 mb-lg">Completion %</h2>
              <div className="text-center">
                <div className="text-5xl font-bold text-primary-600 mb-md">
                  {analytics?.completionPercentage}%
                </div>
                <p className="text-neutral-600">of tasks completed</p>
              </div>
            </Card>
          </div>

          {/* Recent Tasks */}
          <Card>
            <h2 className="text-lg font-bold text-neutral-900 mb-lg">Recent Tasks</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-neutral-200">
                    <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Title</th>
                    <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Status</th>
                    <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Priority</th>
                    <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Deadline</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTasks.map((task) => (
                    <tr key={task._id} className="border-b border-neutral-200 hover:bg-neutral-50">
                      <td className="px-md py-md text-sm text-neutral-900">{task.title}</td>
                      <td className="px-md py-md">
                        <span className="text-xs px-md py-xs rounded-full bg-blue-100 text-blue-800">
                          {task.status}
                        </span>
                      </td>
                      <td className="px-md py-md">
                        <span className={`text-xs px-md py-xs rounded-full ${task.priority === 'high' ? 'bg-red-100 text-red-800' : task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-md py-md text-sm text-neutral-600">
                        {task.deadline ? formatDate(task.deadline) : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
