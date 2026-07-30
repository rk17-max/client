import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
         <div className="flex flex-col items-center gap-4 text-emerald-400">
             <Loader2 size={32} className="animate-spin" />
             <span className="font-mono text-sm tracking-widest">AUTHENTICATING...</span>
         </div>
      </div>
    );
  }

  // If no user, redirect to login
  if (!user) {
    return <Navigate to="/Login" replace />;
  }

  // If user exists, render the child routes
  return <Outlet />;
}
