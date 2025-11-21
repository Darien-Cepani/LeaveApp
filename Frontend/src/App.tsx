import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SupervisorLeaves from './pages/SupervisorLeaves';
import AdminUsers from './pages/AdminUsers';
import Reports from './pages/Reports';
import Profile from './pages/Profile';

const PrivateRoute = ({ roles }: { roles?: string[] }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (roles && role && !roles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route element={<Layout />}>
        <Route element={<PrivateRoute />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route element={<PrivateRoute roles={['SUPERVISOR', 'ADMIN']} />}>
          <Route path="/leaves" element={<SupervisorLeaves />} />
          <Route path="/reports" element={<Reports />} />
        </Route>

        <Route element={<PrivateRoute roles={['ADMIN']} />}>
          <Route path="/users" element={<AdminUsers />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
