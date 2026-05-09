import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiCheckSquare,
  FiFolder,
  FiBarChart2,
  FiSettings,
} from 'react-icons/fi';

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FiHome, roles: ['employee', 'manager'] },
  { path: '/tasks', label: 'Tasks', icon: FiCheckSquare, roles: ['employee', 'manager'] },
  { path: '/projects', label: 'Projects', icon: FiFolder, roles: ['employee', 'manager'] },
  { path: '/analytics', label: 'Analytics', icon: FiBarChart2, roles: ['employee', 'manager'] },
  { path: '/settings', label: 'Settings', icon: FiSettings, roles: ['employee', 'manager'] },
];

export const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const filteredItems = menuItems.filter((item) => item.roles.includes(user?.role));

  const handleNavigate = (path) => {
    navigate(path);
    if (window.innerWidth < 1024) {
      toggleSidebar();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-20"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-neutral-900 text-white pt-20 transform transition-transform duration-300 z-30 lg:static lg:transform-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <nav className="px-md py-lg flex flex-col gap-xs">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center gap-md px-md py-md rounded-md transition ${
                  isActive
                    ? 'bg-primary-500 text-white'
                    : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
