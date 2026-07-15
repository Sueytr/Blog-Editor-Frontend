import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import {
  Calendar, Clock, Eye, User, ArrowLeft, Share2, Download, Copy, FileCode, Printer,
  Facebook, Twitter, Linkedin, Check, Tag
} from 'lucide-react';
import api, { BACKEND_URL } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { DetailSkeleton } from '../components/SkeletonLoader';

const BlogDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const previewContainerRef = useRef(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const response = await api.get(`/blogs/${id}`);
        setBlog(response.data);
      } catch (err) {
        addToast(err.response?.data?.message || 'Failed to fetch article details', 'error');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id, navigate, addToast]);

  // Syntax highlighting trigger
  useEffect(() => {
    if (blog) {
      Prism.highlightAll();
    }
  }, [blog]);

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) return avatarPath;
    return `${BACKEND_URL}${avatarPath}`;
  };

  const getCoverUrl = (coverPath) => {
    if (!coverPath) return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop&q=80';
    if (coverPath.startsWith('http://') || coverPath.startsWith('https://')) return coverPath;
    return `${BACKEND_URL}${coverPath}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Export Features
  const handleDownloadMarkdown = () => {
    if (!blog) return;
    const blob = new Blob([blog.content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${blog.title.toLowerCase().replace(/\s+/g, '-')}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Markdown file download started!', 'success');
  };

  const handleCopyMarkdown = () => {
    if (!blog) return;
    navigator.clipboard.writeText(blog.content);
    setCopiedMd(true);
    addToast('Markdown text copied to clipboard!', 'success');
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleCopyHTML = () => {
    if (!previewContainerRef.current) return;
    // Extract HTML inside the markdown rendering container
    const rawHtml = previewContainerRef.current.innerHTML;
    navigator.clipboard.writeText(rawHtml);
    setCopiedHtml(true);
    addToast('HTML structure copied to clipboard!', 'success');
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <DetailSkeleton />
      </div>
    );
  }

  if (!blog) return null;

  const isOwner = user && blog.author?._id === user._id;
  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(blog.title);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 flex flex-col gap-6 print:p-0">
      {/* Back to blogs / Edit action */}
      <div className="flex justify-between items-center print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {isOwner && (
          <Link
            to={`/blogs/new?edit=${blog._id}`}
            className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 transition"
          >
            Edit Post
          </Link>
        )}
      </div>

      {/* Cover Image banner */}
      <div className="h-64 sm:h-96 w-full rounded-2xl overflow-hidden shadow-md border border-slate-200/50 dark:border-slate-800/50 print:hidden">
        <img
          src={getCoverUrl(blog.coverImage)}
          alt={blog.title}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Article Header */}
      <div className="space-y-4">
        {/* Category badge */}
        <span className="inline-block bg-indigo-50 dark:bg-indigo-950/40 text-[10px] font-bold tracking-wider uppercase text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full border border-indigo-100/30">
          {blog.category}
        </span>

        {/* Title */}
        <h1 className="font-display font-black text-3xl sm:text-5xl text-slate-900 dark:text-white leading-tight">
          {blog.title}
        </h1>

        {/* Article statistics & User details */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-6">
          <div className="flex items-center gap-3">
            {getAvatarUrl(blog.author?.avatar) ? (
              <img
                src={getAvatarUrl(blog.author?.avatar)}
                alt={blog.author?.username}
                className="h-10 w-10 rounded-full object-cover border border-slate-300 dark:border-slate-700"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold border border-indigo-400">
                {blog.author?.username ? blog.author.username.slice(0, 2).toUpperCase() : '?'}
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {blog.author?.username || 'Author'}
              </span>
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-[10.5px] font-semibold">
                <span className="flex items-center gap-0.5"><Calendar className="h-3 w-3" /> {formatDate(blog.createdAt)}</span>
                <span>&bull;</span>
                <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" /> {blog.readingTime}m read</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-400 dark:text-slate-500 text-xs font-semibold">
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              {blog.views} views
            </span>
          </div>
        </div>
      </div>

      {/* Share / Export Toolbar block */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Main rendered text body */}
        <div className="md:col-span-3 space-y-6">
          <div
            ref={previewContainerRef}
            className="prose-markdown max-w-none print:text-black"
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{blog.content}</ReactMarkdown>
          </div>

          {/* Tags list */}
          {blog.tags && blog.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-6 border-t border-slate-100 dark:border-slate-800">
              {blog.tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-3 py-1 rounded-lg"
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Author bio section */}
          {blog.author?.bio && (
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900/60 mt-10 space-y-2 flex gap-4 items-start print:hidden">
              {getAvatarUrl(blog.author?.avatar) ? (
                <img
                  src={getAvatarUrl(blog.author?.avatar)}
                  alt={blog.author?.username}
                  className="h-12 w-12 rounded-full object-cover border border-slate-200 dark:border-slate-850"
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                  {blog.author?.username ? blog.author.username.slice(0, 2).toUpperCase() : '?'}
                </div>
              )}
              <div className="space-y-1">
                <h4 className="font-display font-bold text-xs text-slate-500 uppercase tracking-wider">Written By</h4>
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">{blog.author.username}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {blog.author.bio}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Export/Share toolbox */}
        <div className="md:col-span-1 space-y-6 print:hidden">
          {/* Export tools */}
          <div className="glass-panel p-5 rounded-2xl space-y-3.5 border border-slate-200/50 dark:border-slate-800/50 sticky top-24">
            <h4 className="font-display font-bold text-xs text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800">
              Export Post
            </h4>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={handleCopyMarkdown}
                className="flex items-center justify-between w-full px-3 py-2 rounded-xl border border-slate-100 hover:bg-slate-50 dark:border-slate-850 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Copy className="h-4 w-4 text-indigo-500" />
                  Copy Markdown
                </span>
                {copiedMd && <Check className="h-4 w-4 text-emerald-500" />}
              </button>

              <button
                onClick={handleCopyHTML}
                className="flex items-center justify-between w-full px-3 py-2 rounded-xl border border-slate-100 hover:bg-slate-50 dark:border-slate-850 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <FileCode className="h-4 w-4 text-purple-500" />
                  Copy HTML
                </span>
                {copiedHtml && <Check className="h-4 w-4 text-emerald-500" />}
              </button>

              <button
                onClick={handleDownloadMarkdown}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-xl border border-slate-100 hover:bg-slate-50 dark:border-slate-850 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors text-left"
              >
                <Download className="h-4 w-4 text-indigo-500" />
                Download File (.md)
              </button>

              <button
                onClick={handlePrint}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-xl border border-slate-100 hover:bg-slate-50 dark:border-slate-850 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors text-left"
              >
                <Printer className="h-4 w-4 text-slate-500" />
                Print Article
              </button>
            </div>

            {/* Share Post */}
            <h4 className="font-display font-bold text-xs text-slate-400 uppercase tracking-wider pt-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              Share Article
            </h4>
            <div className="flex items-center justify-around gap-2 pt-2">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 text-slate-500 hover:text-[#1877F2] transition-colors"
                title="Share on Facebook"
              >
                <Facebook className="h-4.5 w-4.5" />
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 text-slate-500 hover:text-[#1DA1F2] transition-colors"
                title="Share on Twitter"
              >
                <Twitter className="h-4.5 w-4.5" />
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 text-slate-500 hover:text-[#0A66C2] transition-colors"
                title="Share on LinkedIn"
              >
                <Linkedin className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogDetailPage;
