import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const MainLayout = () => {
  const { loading } = useAuth();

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
          Initializing App...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/30 dark:bg-slate-950 transition-colors duration-200">
      <Navbar onMenuClick={() => {}} />
      <div className="flex-1 flex flex-col">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};

export default MainLayout;
