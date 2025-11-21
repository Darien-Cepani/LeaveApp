import React from 'react';
import { Link } from 'react-router-dom';

interface BottomNavbarProps {
  role: string | null;
  pendingCount: number | null;
  pathname: string;
}

const BottomNavbar: React.FC<BottomNavbarProps> = ({
  role,
  pendingCount,
  pathname,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-white/90 backdrop-blur supports-backdrop-filter:bg-white/60">
      <div className="mx-auto max-w-screen-2xl">
        <div className="flex items-center justify-around text-xs py-1">
          <Link
            to="/"
            className={`flex flex-col items-center justify-center px-2 py-1 ${
              pathname === '/' ? 'text-blue-600' : 'text-gray-600'
            }`}
          >
            <i className="ri-home-5-line text-lg" />
            <span>Home</span>
          </Link>
          {role === 'SUPERVISOR' && (
            <Link
              to="/leaves"
              className={`relative flex flex-col items-center justify-center px-2 py-1 ${
                pathname.startsWith('/leaves')
                  ? 'text-blue-600'
                  : 'text-gray-600'
              }`}
            >
              <i className="ri-task-line text-lg" />
              <span>Leaves</span>
              {pendingCount && pendingCount > 0 && (
                <span className="absolute -top-0.5 right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-semibold text-white">
                  {pendingCount}
                </span>
              )}
            </Link>
          )}
          {(role === 'SUPERVISOR' || role === 'ADMIN') && (
            <Link
              to="/reports"
              className={`flex flex-col items-center justify-center px-2 py-1 ${
                pathname.startsWith('/reports')
                  ? 'text-blue-600'
                  : 'text-gray-600'
              }`}
            >
              <i className="ri-bar-chart-2-line text-lg" />
              <span>Reports</span>
            </Link>
          )}
          {role === 'ADMIN' && (
            <Link
              to="/users"
              className={`flex flex-col items-center justify-center px-2 py-1 ${
                pathname.startsWith('/users')
                  ? 'text-blue-600'
                  : 'text-gray-600'
              }`}
            >
              <i className="ri-team-line text-lg" />
              <span>Users</span>
            </Link>
          )}
          <Link
            to="/profile"
            className={`flex flex-col items-center justify-center px-2 py-1 ${
              pathname.startsWith('/profile')
                ? 'text-blue-600'
                : 'text-gray-600'
            }`}
          >
            <i className="ri-user-settings-line text-lg" />
            <span>Profile</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default BottomNavbar;
