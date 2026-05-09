import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Card from '../components/common/Card';
import { analyticsService } from '../services/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

export const AnalyticsPage = () => {
  const { user, isManager } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        let data;

        if (isManager) {
          const response = await analyticsService.getManagerAnalytics();
          data = response.data.analytics;
        } else {
          const response = await analyticsService.getPersonalAnalytics();
          data = response.data.analytics;
        }

        setAnalytics(data);
      } catch (error) {
        toast.error('Failed to load analytics');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [isManager]);

  if (loading) {
    return (
      <div className="flex h-screen bg-neutral-50">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        <div className="flex-1 overflow-auto">
          <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-md" />
              <p className="text-neutral-600">Loading analytics...</p>
            </div>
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
          <div className="mb-2xl">
            <h1 className="text-3xl font-bold text-neutral-900">Analytics</h1>
            <p className="text-neutral-600 mt-md">Track your performance and productivity</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg mb-2xl">
            <Card>
              <p className="text-neutral-600 text-sm mb-md">Total Tasks</p>
              <p className="text-4xl font-bold text-primary-600">{analytics?.totalTasks}</p>
            </Card>
            <Card>
              <p className="text-neutral-600 text-sm mb-md">Completed</p>
              <p className="text-4xl font-bold text-green-600">{analytics?.completedTasks}</p>
            </Card>
            <Card>
              <p className="text-neutral-600 text-sm mb-md">Overdue</p>
              <p className="text-4xl font-bold text-red-600">{analytics?.overdueTasks}</p>
            </Card>
            <Card>
              <p className="text-neutral-600 text-sm mb-md">Completion Rate</p>
              <p className="text-4xl font-bold text-blue-600">{analytics?.completionPercentage}%</p>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg mb-2xl">
            <Card>
              <h2 className="text-lg font-bold text-neutral-900 mb-lg">Completion Distribution</h2>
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
              <h2 className="text-lg font-bold text-neutral-900 mb-lg">Task Status Overview</h2>
              <div className="space-y-md">
                <div>
                  <div className="flex justify-between mb-xs">
                    <span className="text-sm text-neutral-600">Completed</span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {analytics?.completedTasks} / {analytics?.totalTasks}
                    </span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${analytics?.totalTasks ? (analytics?.completedTasks / analytics?.totalTasks) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-xs">
                    <span className="text-sm text-neutral-600">Overdue</span>
                    <span className="text-sm font-semibold text-neutral-900">{analytics?.overdueTasks}</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div
                      className="bg-red-500 h-2 rounded-full"
                      style={{
                        width: `${analytics?.totalTasks ? (analytics?.overdueTasks / analytics?.totalTasks) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Employee Analytics (Manager only) */}
          {isManager && analytics?.employeeAnalytics && (
            <Card>
              <h2 className="text-lg font-bold text-neutral-900 mb-lg">Employee Performance</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Employee</th>
                      <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Total Tasks</th>
                      <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Completed</th>
                      <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Completion %</th>
                      <th className="text-left px-md py-md text-sm font-semibold text-neutral-700">Overdue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.employeeAnalytics.map((emp, idx) => (
                      <tr key={idx} className="border-b border-neutral-200 hover:bg-neutral-50">
                        <td className="px-md py-md text-sm font-semibold text-neutral-900">{emp.employee}</td>
                        <td className="px-md py-md text-sm text-neutral-600">{emp.totalTasks}</td>
                        <td className="px-md py-md text-sm text-neutral-600">{emp.completedTasks}</td>
                        <td className="px-md py-md">
                          <span className="text-sm font-semibold text-green-600">{emp.completionPercentage}%</span>
                        </td>
                        <td className="px-md py-md">
                          <span className="text-sm font-semibold text-red-600">{emp.overdueTasks}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
};

export default AnalyticsPage;
