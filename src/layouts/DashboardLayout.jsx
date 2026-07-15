import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const DashboardLayout = () => {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="relative flex items-center justify-center">
          <div className="h-16 w-16 rounded-2xl bg-indigo-600/10 dark:bg-indigo-400/10 border border-indigo-500/30 flex items-center justify-center animate-pulse-slow">
            <span className="font-display font-black text-xl text-indigo-600 dark:text-indigo-400">M</span>
          </div>
          <div className="absolute inset-0 rounded-2xl border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent border-r-transparent animate-spin"></div>
        </div>
        <p className="mt-4 text-xs font-semibold text-slate-400 tracking-widest uppercase">
          Loading Studio...
        </p>
      </div>
    );
  }

  // Redirect to Login if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50/50 dark:bg-slate-950 transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />
        
        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto flex flex-col">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default DashboardLayout;
