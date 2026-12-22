import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface Props {
  children: React.ReactNode;
  adminOnly?: boolean;
  roles?: UserRole[];
}

// Frontend route guard — the backend independently re-verifies the role on
// every API call from the JWT, so this only prevents UI navigation; it is
// not the security boundary by itself.
const ProtectedRoute: React.FC<Props> = ({ children, adminOnly, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  // Admin is always allowed through role-gated routes for monitoring/testing purposes.
  if (roles && user.role !== 'admin' && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
