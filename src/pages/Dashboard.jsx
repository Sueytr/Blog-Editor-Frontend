import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, FileText, CheckCircle, Eye, Clock, Calendar, PlusCircle, ArrowRight, Activity, Settings, User } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { StatsSkeleton } from '../components/SkeletonLoader';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Load User's blogs
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/blogs?myBlogs=true&limit=100');
        setBlogs(response.data.blogs || []);
      } catch (err) {
        addToast(err.response?.data?.message || 'Failed to fetch dashboard metrics', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [addToast]);

  // Aggregate Metrics
  const totalBlogs = blogs.length;
  const publishedBlogs = blogs.filter((b) => b.status === 'published').length;
  const draftBlogs = blogs.filter((b) => b.status === 'draft').length;
  
  const totalViews = blogs.reduce((sum, b) => sum + (b.views || 0), 0);
  const avgReadingTime = totalBlogs > 0 
    ? Math.round(blogs.reduce((sum, b) => sum + (b.readingTime || 1), 0) / totalBlogs) 
    : 0;

  const lastEditedBlog = blogs.length > 0 
    ? [...blogs].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0]
    : null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Simulated Weekly Views statistics array for the SVG graph
  const getWeeklyStats = () => {
    if (blogs.length === 0) return [0, 0, 0, 0, 0, 0, 0];
    // Base traffic distribution
    const base = [10, 25, 18, 42, 30, 58, 40];
    // Scale up based on views
    const multiplier = Math.max(1, Math.round(totalViews / 50));
    return base.map(v => v * multiplier);
  };

  const chartData = getWeeklyStats();
  const maxVal = Math.max(...chartData, 100);

  // Generate SVG Polyline coordinates from data
  const polylinePoints = chartData
    .map((val, idx) => {
      const x = (idx * 50) + 20;
      const y = 160 - (val / maxVal) * 120;
      return `${x},${y}`;
    })
    .join(' ');

  const gridVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  return (
    <div className="space-y-8 flex flex-col">
      {/* Welcome banner */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white">
            Workspace Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold mt-1">
            Analyze blog traffic, manage draft creations, and review metrics.
          </p>
        </div>
        <Link
          to="/blogs/new"
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition shadow shadow-indigo-600/10 active:scale-95 self-start"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          Write New Blog
        </Link>
      </div>

      {loading ? (
        /* Stats loading grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatsSkeleton />
          <StatsSkeleton />
          <StatsSkeleton />
        </div>
      ) : (
        <>
          {/* Metrics Grid */}
          <motion.div
            variants={gridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {/* Total Blogs */}
            <motion.div variants={cardVariants} className="glass-panel p-6 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Articles</span>
                <h3 className="font-display font-black text-3xl text-slate-900 dark:text-white">{totalBlogs}</h3>
                <p className="text-[10px] font-medium text-slate-500">{publishedBlogs} Published &bull; {draftBlogs} Drafts</p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
                <BookOpen className="h-5.5 w-5.5" />
              </div>
            </motion.div>

            {/* Total Views */}
            <motion.div variants={cardVariants} className="glass-panel p-6 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Accumulated Views</span>
                <h3 className="font-display font-black text-3xl text-slate-900 dark:text-white">{totalViews}</h3>
                <p className="text-[10px] font-medium text-slate-500">Across all published posts</p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
                <Eye className="h-5.5 w-5.5" />
              </div>
            </motion.div>

            {/* Avg Reading Time */}
            <motion.div variants={cardVariants} className="glass-panel p-6 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Avg. Reading Time</span>
                <h3 className="font-display font-black text-3xl text-slate-900 dark:text-white">{avgReadingTime}m</h3>
                <p className="text-[10px] font-medium text-slate-500">Estimated duration per post</p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 flex items-center justify-center">
                <Clock className="h-5.5 w-5.5" />
              </div>
            </motion.div>
          </motion.div>

          {/* Quick Info / Graph Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Graphic Traffic representation */}
            <div className="lg:col-span-2 glass-panel rounded-2xl p-6 flex flex-col justify-between">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="h-4.5 w-4.5 text-indigo-500 animate-pulse" />
                  <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200">
                    Weekly View Traffic (Views / Day)
                  </h3>
                </div>
                <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-md">
                  Active Analytics
                </span>
              </div>

              {/* Pure SVG Graph */}
              <div className="w-full h-44 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl relative border border-slate-100 dark:border-slate-900/60 p-2 overflow-hidden flex items-end">
                <svg className="w-full h-full" viewBox="0 0 340 165" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="20" y1="40" x2="320" y2="40" stroke="#f1f5f9" strokeDasharray="3" className="dark:stroke-slate-900/60" />
                  <line x1="20" y1="100" x2="320" y2="100" stroke="#f1f5f9" strokeDasharray="3" className="dark:stroke-slate-900/60" />
                  <line x1="20" y1="160" x2="320" y2="160" stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  
                  {/* Line Graph */}
                  <polyline
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />

                  {/* Dot anchors */}
                  {chartData.map((val, idx) => {
                    const cx = (idx * 50) + 20;
                    const cy = 160 - (val / maxVal) * 120;
                    return (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r="4"
                        className="fill-indigo-600 dark:fill-indigo-400 stroke-white dark:stroke-slate-950 stroke-2"
                      />
                    );
                  })}
                </svg>

                {/* Day Labels */}
                <div className="absolute bottom-1 left-0 right-0 px-5 flex justify-between text-[9px] font-bold text-slate-400 select-none">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200">
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                <Link
                  to="/blogs/new"
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-500/20 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-all text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  <PlusCircle className="h-4 w-4 text-indigo-500" />
                  Create a Post
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-500/20 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-all text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  <User className="h-4 w-4 text-purple-500" />
                  Update Profile Details
                </Link>
                <Link
                  to="/settings"
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-500/20 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-all text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  Configure Editor Themes
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Blogs & Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Blogs */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200">
                  Recently Updated Articles
                </h3>
                <Link
                  to="/blogs"
                  className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {blogs.length === 0 ? (
                /* Empty blogs list placeholder */
                <div className="glass-panel p-8 rounded-2xl text-center text-xs text-slate-400 italic">
                  No blogs created yet. Click "Write New Blog" to get started!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {blogs.slice(0, 2).map((blog) => (
                    <div
                      key={blog._id}
                      className="glass-panel p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[9px] bg-slate-100 dark:bg-slate-800 font-bold px-2 py-0.5 rounded text-slate-500">
                            {blog.category}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded text-white ${
                            blog.status === 'published' ? 'bg-emerald-600' : 'bg-indigo-600'
                          }`}>
                            {blog.status}
                          </span>
                        </div>
                        <h4 className="font-display font-bold text-slate-800 dark:text-slate-100 text-sm line-clamp-1 hover:text-indigo-600 dark:hover:text-indigo-400">
                          <Link to={`/blogs/${blog._id}`}>{blog.title}</Link>
                        </h4>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">
                          Last edited: {formatDate(blog.updatedAt)}
                        </p>
                      </div>
                      <div className="border-t border-slate-50 dark:border-slate-800/80 pt-2.5 mt-3 flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {blog.views} views</span>
                        <Link to={`/blogs/new?edit=${blog._id}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                          Edit Article
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Activity Stream Feed */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200">
                Recent Activities
              </h3>
              <div className="space-y-3.5">
                {blogs.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No activity registered yet.</p>
                ) : (
                  blogs.slice(0, 3).map((blog, idx) => (
                    <div key={idx} className="flex gap-3 text-xs leading-normal">
                      <div className="flex-shrink-0 h-2 w-2 rounded-full bg-indigo-500 mt-1.5" />
                      <div>
                        <p className="text-slate-700 dark:text-slate-300 font-medium">
                          You updated <strong className="font-semibold text-slate-800 dark:text-white">"{blog.title}"</strong>
                        </p>
                        <span className="text-[9px] text-slate-400 font-bold block mt-0.5">
                          {formatDate(blog.updatedAt)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
