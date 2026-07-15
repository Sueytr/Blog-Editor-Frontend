import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, Zap, Edit3, ArrowRight, Eye, Shield, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { user } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] overflow-hidden flex flex-col justify-center bg-slate-50/20 dark:bg-slate-950/20 py-12">
      {/* Decorative Blur Background Blobs */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-10 z-10"
      >
        {/* Sparkle Banner */}
        <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-800/30 text-xs font-bold text-indigo-600 dark:text-indigo-400">
          <Sparkles className="h-3.5 w-3.5" />
          The Ultimate Markdown Workspace
        </motion.div>

        {/* Heading */}
        <motion.div variants={itemVariants} className="space-y-4">
          <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl leading-tight bg-gradient-to-r from-slate-950 via-indigo-950 to-purple-950 dark:from-white dark:via-indigo-200 dark:to-purple-200 bg-clip-text text-transparent tracking-tight">
            Create, Edit & Publish <br />
            <span className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">Markdown Blogs</span> Beautifully
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Write using an editor inspired by Notion, view real-time rendered output, manage drafts, upload files seamlessly, and publish on a Vercel-like dashboard.
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center gap-4">
          {user ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-semibold rounded-2xl transition shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
            >
              Go to Dashboard
              <ArrowRight className="h-4.5 w-4.5" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-semibold rounded-2xl transition shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                Start Writing Free
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl transition active:scale-98"
              >
                Sign In
              </Link>
            </>
          )}
        </motion.div>

        {/* Features grid */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-12 text-left"
        >
          <div className="glass-panel p-6 rounded-2xl space-y-3 border border-slate-200/50 dark:border-slate-800/50">
            <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl flex items-center justify-center text-indigo-500">
              <Edit3 className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">Notion-Style Editor</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Dual-pane real-time rendering, keyboard shortcuts, image drops, autosave, and custom sizing.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 border border-slate-200/50 dark:border-slate-800/50">
            <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center text-emerald-500">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">Instant Exports</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Download posts as Markdown `.md` files, copy raw HTML, copy MD, or export directly to printer layouts.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 border border-slate-200/50 dark:border-slate-800/50">
            <div className="h-10 w-10 bg-purple-50 dark:bg-purple-950/40 rounded-xl flex items-center justify-center text-purple-500">
              <Globe className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">Cloudinary Storage</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Drag-and-drop cover and content uploads powered by Cloudinary, with local storage fallbacks.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 border border-slate-200/50 dark:border-slate-800/50">
            <div className="h-10 w-10 bg-pink-50 dark:bg-pink-950/40 rounded-xl flex items-center justify-center text-pink-500">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">JWT Secured Profile</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Full user profile controls, avatars uploads, token authentication, and password updates.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LandingPage;
