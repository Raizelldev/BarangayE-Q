import { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate } from
'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { UserProvider, useUser } from './contexts/UserContext';
import { QueueProvider } from './contexts/QueueContext';
import { AuthProvider } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { ResidentDashboard } from './pages/ResidentDashboard';
import { BookAppointment } from './pages/BookAppointment';
import { QueueStatus } from './pages/QueueStatus';
import { AdminDashboard } from './pages/AdminDashboard';
function AppContent() {
  const { user, login } = useUser();
  
  const handleLogin = (userData: { name: string; email: string; role: 'resident' | 'admin' }) => {
    login(userData);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />} />

        <Route element={<Layout />}>
          {/* Resident Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute requiredRole="resident" currentRole={user.role}>
              <ResidentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/book" element={
            <ProtectedRoute requiredRole="resident" currentRole={user.role}>
              <BookAppointment />
            </ProtectedRoute>
          } />
          <Route path="/queue" element={
            <ProtectedRoute requiredRole="resident" currentRole={user.role}>
              <QueueStatus />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin" currentRole={user.role}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/queue" element={
            <ProtectedRoute requiredRole="admin" currentRole={user.role}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />} />
      </Routes>
    </Router>
  );
}

export function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <QueueProvider>
          <AppContent />
        </QueueProvider>
      </UserProvider>
    </AuthProvider>
  );
}