import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface TopNavbarProps {
  username: string | null;
  role: string | null;
  pendingCount: number | null;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onLogout: () => void;
}

const TopNavbar: React.FC<TopNavbarProps> = ({
  username,
  role,
  pendingCount,
  menuOpen,
  onToggleMenu,
  onLogout,
}) => {
  return (
    <nav className="sticky top-4 z-40 flex justify-center px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-auto w-full max-w-screen-2xl rounded-2xl border border-white/80 bg-white/70 shadow-md backdrop-blur supports-backdrop-filter:bg-white/75">
        <div className="grid grid-cols-3 h-16 items-center md:flex md:justify-between px-3 sm:px-4">
          <motion.div
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-4 md:gap-8"
          >
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="" />
              <span className="text-lg font-semibold tracking-tight">Leave</span>
            </Link>
            <div className="hidden items-center gap-6 md:flex">
              <Link
                to="/"
                className="text-sm text-gray-900 transition-colors hover:text-blue-600"
              >
                Home
              </Link>
              {(role === 'SUPERVISOR' || role === 'ADMIN') && (
                <Link
                  to="/leaves"
                  className="relative flex items-center gap-1 text-sm text-gray-600 transition-colors hover:text-blue-600"
                >
                  Leave Management
                  {pendingCount !== null && pendingCount > 0 && (
                    <span className="inline-flex h-4 min-w-[20px] items-center justify-center rounded-full bg-orange-400/70 px-1 text-[10px] font-semibold text-white">
                      {pendingCount}
                    </span>
                  )}
                  
                </Link>
              )}
              {(role === 'SUPERVISOR' || role === 'ADMIN') && (
                <Link
                  to="/reports"
                  className="text-sm text-gray-600 transition-colors hover:text-blue-600"
                >
                  Report History
                </Link>
              )}
              {role === 'ADMIN' && (
                <Link
                  to="/users"
                  className="text-sm text-gray-600 transition-colors hover:text-blue-600"
                >
                  User Management
                </Link>
              )}
              <Link
                to="/profile"
                className="text-sm text-gray-600 transition-colors hover:text-blue-600"
              >
                Profile
              </Link>
            </div>
          </motion.div>
          <div className="flex items-center justify-center col-start-2 md:justify-self-auto md:col-auto">
            <div className="flex flex-col items-center gap-0.5 text-center">
              <span className="text-md font-base tracking-tight text-gray-800">
                {username}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em]",
                  role === "ADMIN" && "border-purple-200 bg-purple-50 text-purple-600",
                  role === "SUPERVISOR" && "border-red-200 bg-red-50 text-red-600",
                  role === "USER" && "border-[#1d9bf0]/40 bg-[#e8f3ff] text-[#1d9bf0]"
                )}
              >
                <i
                  className={cn(
                    "text-[10px]",
                    role === "ADMIN" && "ri-shield-line text-purple-500",
                    role === "SUPERVISOR" && "ri-glasses-2-line text-red-500",
                    role === "USER" && "ri-user-3-line text-blue-500"
                  )}
                />
                {role?.toLowerCase()}
              </span>
            </div>
            <Button
              size="sm"
              className="ml-4 hidden md:inline-flex bg-red-500 text-white items-center gap-1 rounded-full cursor-pointer hover:bg-red-700 hover:translate-x-px active:translate-x-[5px] hover:shadow-sm active:scale-98 transition-all"
              onClick={onLogout}
            >
              <i className="ri-logout-box-r-line" />
              <span className="text-xs">Logout</span>
            </Button>
          </div>
          <div className="justify-self-end col-start-3 md:hidden">
            <button
              className="inline-flex items-center justify-center rounded-md border px-2.5 py-2 text-gray-700"
              aria-label="Toggle menu"
              onClick={onToggleMenu}
            >
              <i
                className={
                  menuOpen ? 'ri-close-line text-xl' : 'ri-menu-line text-xl'
                }
              />
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden pb-3 border-t bg-white/95">
            <div className="flex flex-col gap-1 pt-3 px-1">
              <Link
                to="/"
                onClick={onToggleMenu}
                className="py-2 text-sm text-gray-900 flex items-center gap-2"
              >
                <i className="ri-home-5-line text-lg text-gray-500" /> Home
              </Link>
              {role === 'SUPERVISOR' && (
                <Link
                  to="/leaves"
                  onClick={onToggleMenu}
                  className="py-2 text-sm text-gray-700 flex items-center gap-2"
                >
                  <i className="ri-task-line text-lg text-gray-500" />
                  <span>Leave Management</span>
                  {pendingCount && pendingCount > 0 && (
                    <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              )}
              {(role === 'SUPERVISOR' || role === 'ADMIN') && (
                <Link
                  to="/reports"
                  onClick={onToggleMenu}
                  className="py-2 text-sm text-gray-700 flex items-center gap-2"
                >
                  <i className="ri-bar-chart-2-line text-lg text-gray-500" />
                  Report History
                </Link>
              )}
              {role === 'ADMIN' && (
                <Link
                  to="/users"
                  onClick={onToggleMenu}
                  className="py-2 text-sm text-gray-700 flex items-center gap-2"
                >
                  <i className="ri-team-line text-lg text-gray-500" /> User Management
                </Link>
              )}
              <Link
                to="/profile"
                onClick={onToggleMenu}
                className="py-2 text-sm text-gray-700 flex items-center gap-2"
              >
                <i className="ri-user-settings-line text-lg text-gray-500" /> Profile
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-red-500 px-4 py-2 text-sm font-medium text-white shadow-sm cursor-pointer hover:bg-red-700 active:scale-95 transition"
              >
                <i className="ri-logout-box-r-line" /> Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default TopNavbar;
