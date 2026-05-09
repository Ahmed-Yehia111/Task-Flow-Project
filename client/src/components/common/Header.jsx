import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { useState } from 'react';

export const Header = ({ toggleSidebar, sidebarOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-40">
      <div className="flex items-center justify-between px-lg py-md">
        <div className="flex items-center gap-md">
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-xs rounded-md hover:bg-neutral-100"
          >
            {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
          <h1 className="text-2xl font-bold text-primary-600">TaskFlow</h1>
        </div>

        <div className="flex items-center gap-lg">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold hover:bg-primary-600 transition"
            >
              {user?.name?.[0]?.toUpperCase()}
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-neutral-200 z-50">
                <div className="px-lg py-md border-b border-neutral-200">
                  <p className="font-semibold text-neutral-900">{user?.name}</p>
                  <p className="text-sm text-neutral-600">{user?.email}</p>
                  <p className="text-xs text-neutral-500 mt-xs capitalize">
                    {user?.role}
                  </p>
                </div>

                <button
                  onClick={() => navigate('/profile')}
                  className="w-full text-left px-lg py-md hover:bg-neutral-100 transition"
                >
                  Profile
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-lg py-md hover:bg-neutral-100 transition text-red-600 flex items-center gap-md"
                >
                  <FiLogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
