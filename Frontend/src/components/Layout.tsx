import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import type { LeaveRequest } from '../types';
import TopNavbar from './custom/TopNavbar';
import BottomNavbar from './custom/BottomNavbar';

const Layout = () => {
    const { username, role, logout } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const [menuOpen, setMenuOpen] = useState(false);
    const [pendingCount, setPendingCount] = useState<number | null>(null);

    useEffect(() => {
        const loadPending = async () => {
            if (role !== 'SUPERVISOR' && role !== 'ADMIN') {
                setPendingCount(null);
                return;
            }
            try {
                const res = await api.get<LeaveRequest[]>('/leaves/all');
                const count = res.data.filter(l => l.status === 'PENDING').length;
                setPendingCount(count);
            } catch (e) {
                console.error('Failed to load pending leaves', e);
            }
        };
        loadPending();
    }, [role]);

    return (
        <div className="min-h-screen w-screen bg-linear-to-br from-slate-50 to-white">      
            <TopNavbar
              username={username}
              role={role}
              pendingCount={pendingCount}
              menuOpen={menuOpen}
              onToggleMenu={() => setMenuOpen((v) => !v)}
              onLogout={handleLogout}
            />

            <main className="pt-12 pb-24 md:pb-8">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8"
                >
                    <Outlet />
                </motion.div>
            </main>
            {/* Mobile Bottom Navbar - mirrors top nav links */}
            <BottomNavbar role={role} pendingCount={pendingCount} pathname={pathname} />
        </div>
    );
}

export default Layout;
