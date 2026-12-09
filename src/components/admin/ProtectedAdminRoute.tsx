import React from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authReady, adminChecking, user, isAdmin } = useAuth();

  if (!authReady || adminChecking) {
    return (
      <div className="min-h-screen bg-[#F7F4EC] flex flex-col items-center justify-center p-6">
        <Loader2 className="w-7 h-7 animate-spin text-[#1B4332] mb-3" />
        <p className="text-sm text-[#5C544B]">Verifying administrator session...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};
