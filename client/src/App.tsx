// client/src/App.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
// Removed unused Typography import
import FacultySearch from './pages/admin/FacultySearch';
import Login from './pages/Login';
import Layout from './components/Layout';
import ProfilePage from './pages/profile/ProfilePage';
import type { RootState } from './store/store';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Pages */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>

        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Profile Page */}
        <Route path="/profile" element={<ProfilePage />} />

        {/* Faculty Search */}
        <Route path="/search" element={<FacultySearch />} />

        {/* Super Admin Dashboard */}
        <Route path="/super-admin" element={<SuperAdminDashboard />} />

      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;