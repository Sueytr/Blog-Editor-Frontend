import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Eye, MoreVertical, Edit, Copy, Trash2, Archive, RotateCcw, Share2, Link as LinkIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BACKEND_URL } from '../services/api';
import { useToast } from '../context/ToastContext';

const BlogCard = ({ blog, isOwner, onAction }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { addToast } = useToast();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) return avatarPath;
    return `${BACKEND_URL}${avatarPath}`;
  };

  const getCoverUrl = (coverPath) => {
    if (!coverPath) return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60';
    if (coverPath.startsWith('http://') || coverPath.startsWith('https://')) return coverPath;
    return `${BACKEND_URL}${coverPath}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const copyShareLink = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/blogs/${blog._id}`;
    navigator.clipboard.writeText(shareUrl);
    addToast('Link copied to clipboard!', 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col glass-panel rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-500/20 dark:hover:border-indigo-500/20 transition-all duration-300"
    >
      {/* Cover Image */}
      <Link to={`/blogs/${blog._id}`} className="relative h-48 w-full overflow-hidden block">
        <img
          src={getCoverUrl(blog.coverImage)}
          alt={blog.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Category Badge */}
        <span className="absolute top-4 left-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-[10px] font-bold tracking-wider uppercase text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full shadow-sm">
          {blog.category}
        </span>

        {/* Status Badge */}
        {isOwner && (
          <span
            className={`absolute top-4 right-4 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm text-white ${
              blog.status === 'published'
                ? 'bg-emerald-600'
                : blog.status === 'archived'
                ? 'bg-slate-600'
                : 'bg-indigo-600'
            }`}
          >
            {blog.status}
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col">
        {/* Title */}
        <Link to={`/blogs/${blog._id}`}>
          <h3 className="font-display font-bold text-lg leading-snug mb-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-2 text-slate-900 dark:text-white">
            {blog.title}
          </h3>
        </Link>

        {/* Snippet / Preview content (strips markdown tags) */}
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4">
          {blog.content ? blog.content.replace(/[#*`_\[\]]/g, '').slice(0, 150) + '...' : ''}
        </p>

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {blog.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-lg"
              >
                #{tag}
              </span>
            ))}
            {blog.tags.length > 3 && (
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                +{blog.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800 my-4 mt-auto" />

        {/* Footer: Author & Stats */}
        <div className="flex items-center justify-between mt-auto">
          {/* Author */}
          <div className="flex items-center gap-2">
            {getAvatarUrl(blog.author?.avatar) ? (
              <img
                src={getAvatarUrl(blog.author?.avatar)}
                alt={blog.author?.username}
                className="h-7.5 w-7.5 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="h-7.5 w-7.5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold border border-indigo-400">
                {blog.author?.username ? blog.author.username.slice(0, 2).toUpperCase() : '?'}
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {blog.author?.username || 'Author'}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                {formatDate(blog.createdAt)}
              </span>
            </div>
          </div>

          {/* Views & Reading Time */}
          <div className="flex items-center gap-3 text-slate-400 dark:text-slate-500 text-[10.5px] font-medium">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {blog.views || 0}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {blog.readingTime || 1}m
            </span>

            {/* Quick action trigger or share button */}
            {isOwner ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMenuOpen(!menuOpen);
                  }}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      transition={{ duration: 0.1 }}
                      className="absolute right-0 bottom-full mb-1.5 w-40 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-xl ring-1 ring-black/5 z-20 text-slate-700 dark:text-slate-300"
                    >
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setMenuOpen(false);
                          onAction('edit', blog);
                        }}
                        className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                      >
                        <Edit className="h-3.5 w-3.5 text-indigo-500" />
                        Edit Article
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setMenuOpen(false);
                          onAction('duplicate', blog);
                        }}
                        className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                      >
                        <Copy className="h-3.5 w-3.5 text-indigo-500" />
                        Duplicate
                      </button>
                      {blog.status !== 'archived' ? (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setMenuOpen(false);
                            onAction('archive', blog);
                          }}
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                        >
                          <Archive className="h-3.5 w-3.5 text-amber-500" />
                          Archive
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setMenuOpen(false);
                            onAction('restore', blog);
                          }}
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                        >
                          <RotateCcw className="h-3.5 w-3.5 text-teal-500" />
                          Restore
                        </button>
                      )}
                      <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setMenuOpen(false);
                          onAction('delete', blog);
                        }}
                        className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-left"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete Post
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={copyShareLink}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all active:scale-90"
                title="Copy share link"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BlogCard;
