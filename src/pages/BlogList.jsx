import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, ArrowUpDown, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import BlogCard from '../components/BlogCard';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import { CardSkeleton } from '../components/SkeletonLoader';

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  
  // Query parameters state
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modal control states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('delete'); // 'delete' | 'archive' | 'restore'
  const [selectedBlog, setSelectedBlog] = useState(null);

  const { addToast } = useToast();
  const navigate = useNavigate();

  // Load user's blogs
  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        myBlogs: 'true',
        page: currentPage.toString(),
        limit: '6',
        sortBy,
        sortOrder,
      });

      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (status) params.append('status', status);

      const response = await api.get(`/blogs?${params.toString()}`);
      setBlogs(response.data.blogs || []);
      setTotalPages(response.data.pages || 1);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to retrieve blogs list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [currentPage, category, status, sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchBlogs();
  };

  // Blog operations handlers
  const handleActionClick = (action, blog) => {
    setSelectedBlog(blog);
    if (action === 'edit') {
      navigate(`/blogs/new?edit=${blog._id}`);
    } else if (action === 'duplicate') {
      handleDuplicate(blog._id);
    } else {
      setModalType(action);
      setModalOpen(true);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const response = await api.post(`/blogs/${id}/duplicate`);
      addToast(`Duplicated "${response.data.title}" successfully!`, 'success');
      fetchBlogs();
    } catch (error) {
      addToast('Failed to duplicate blog', 'error');
    }
  };

  const handleConfirmModal = async () => {
    if (!selectedBlog) return;

    try {
      if (modalType === 'delete') {
        await api.delete(`/blogs/${selectedBlog._id}`);
        addToast('Blog post deleted successfully', 'success');
      } else if (modalType === 'archive') {
        await api.put(`/blogs/${selectedBlog._id}`, { status: 'archived' });
        addToast('Blog archived', 'success');
      } else if (modalType === 'restore') {
        await api.put(`/blogs/${selectedBlog._id}`, { status: 'draft' });
        addToast('Blog restored to drafts', 'success');
      }
      fetchBlogs();
    } catch (error) {
      addToast(error.response?.data?.message || 'Action execution failed', 'error');
    }
  };

  return (
    <div className="space-y-6 flex flex-col">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white">
            My Articles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold mt-1">
            Manage your draft, published and archived markdown articles.
          </p>
        </div>
        <button
          onClick={() => navigate('/blogs/new')}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition shadow active:scale-95 self-start"
        >
          <Plus className="h-4.5 w-4.5" />
          Create Blog
        </button>
      </div>

      {/* Search and Filters Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="md:col-span-5 relative">
          <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title or contents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-16 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-800 dark:text-slate-200 font-medium"
          />
          <button
            type="submit"
            className="absolute right-2 top-2 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg transition"
          >
            Find
          </button>
        </form>

        {/* Category Filter */}
        <div className="md:col-span-2 relative">
          <Filter className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-600 dark:text-slate-400 font-semibold appearance-none cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="General">General</option>
            <option value="Technology">Technology</option>
            <option value="Design">Design</option>
            <option value="Development">Development</option>
            <option value="Writing">Writing</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="md:col-span-2 relative">
          <Filter className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-600 dark:text-slate-400 font-semibold appearance-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {/* Sorting Fields */}
        <div className="md:col-span-3 relative">
          <ArrowUpDown className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
              setCurrentPage(1);
            }}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-600 dark:text-slate-400 font-semibold appearance-none cursor-pointer"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="views-desc">Most Viewed</option>
            <option value="title-asc">Title A-Z</option>
          </select>
        </div>
      </div>

      {/* Blogs list loading/render */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : blogs.length === 0 ? (
        /* Premium Empty State */
        <div className="glass-panel p-16 rounded-2xl text-center max-w-xl mx-auto space-y-4">
          <div className="h-16 w-16 bg-slate-100 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400 mx-auto border border-slate-200 dark:border-slate-800">
            <Search className="h-7 w-7" />
          </div>
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-200">No blogs found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            We couldn't find any articles matching your search criteria. Try modifying your filter keywords or write a new blog.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('');
              setStatus('');
              fetchBlogs();
            }}
            className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Card list */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <BlogCard
                key={blog._id}
                blog={blog}
                isOwner={true}
                onAction={(action) => handleActionClick(action, blog)}
              />
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </>
      )}

      {/* Confirm Action Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmModal}
        title={
          modalType === 'delete'
            ? 'Delete Article'
            : modalType === 'archive'
            ? 'Archive Article'
            : 'Restore Article'
        }
        message={
          modalType === 'delete'
            ? `Are you sure you want to permanently delete "${selectedBlog?.title}"? This action is irreversible.`
            : modalType === 'archive'
            ? `Archive "${selectedBlog?.title}"? It will no longer show in public feeds.`
            : `Restore "${selectedBlog?.title}" to drafts?`
        }
        confirmText={
          modalType === 'delete' ? 'Delete' : modalType === 'archive' ? 'Archive' : 'Restore'
        }
        type={modalType === 'delete' ? 'danger' : 'info'}
      />
    </div>
  );
};

export default BlogList;
