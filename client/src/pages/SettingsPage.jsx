import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';
import toast from 'react-hot-toast';

export const SettingsPage = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    department: user?.department || '',
  });

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await updateProfile({
        name: formData.name,
        department: formData.department,
      });
      setIsEditing(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-neutral-50">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="flex-1 overflow-auto">
        <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />

        <main className="p-lg lg:p-2xl max-w-2xl">
          <div className="mb-2xl">
            <h1 className="text-3xl font-bold text-neutral-900">Settings</h1>
            <p className="text-neutral-600 mt-md">Manage your profile and preferences</p>
          </div>

          {/* Profile Card */}
          <Card className="mb-lg">
            <div className="flex items-start justify-between mb-lg">
              <h2 className="text-lg font-bold text-neutral-900">Profile Information</h2>
              {!isEditing && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </Button>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-lg">
              <Input
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />

              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email}
                disabled
              />

              <Input
                label="Department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Your department"
              />

              <div>
                <p className="text-sm text-neutral-600 mb-md">Role</p>
                <p className="text-base text-neutral-900 font-semibold capitalize">{user?.role}</p>
              </div>

              {isEditing && (
                <div className="flex gap-md">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isLoading}
                    className="flex-1"
                  >
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        name: user?.name || '',
                        email: user?.email || '',
                        department: user?.department || '',
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </form>
          </Card>

          {/* Security Card */}
          <Card className="mb-lg">
            <h2 className="text-lg font-bold text-neutral-900 mb-lg">Security</h2>
            <div className="space-y-md">
              <div>
                <p className="text-neutral-900 font-semibold mb-md">Password</p>
                <p className="text-sm text-neutral-600 mb-md">Last changed 3 months ago</p>
                <Button variant="secondary" size="sm">
                  Change Password
                </Button>
              </div>
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-200 bg-red-50">
            <h2 className="text-lg font-bold text-red-900 mb-lg">Danger Zone</h2>
            <div className="space-y-md">
              <div>
                <p className="text-red-900 font-semibold mb-md">Logout</p>
                <p className="text-sm text-red-700 mb-md">Sign out from your account</p>
                <Button variant="danger" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default SettingsPage;
