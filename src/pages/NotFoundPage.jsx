import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-50/10 dark:bg-slate-950/10 min-h-[calc(100vh-140px)]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="glass-panel text-center max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-2xl space-y-6"
      >
        {/* Error Code */}
        <h2 className="font-display font-black text-7xl text-indigo-600 dark:text-indigo-400">
          404
        </h2>

        {/* Message */}
        <div className="space-y-1">
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-250">
            Page Not Found
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed font-semibold">
            The page you are looking for doesn't exist or has been moved.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 transition active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow transition active:scale-95"
          >
            <Home className="h-4 w-4" />
            Go Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
