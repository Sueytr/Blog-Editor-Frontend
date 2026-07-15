import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Save, Globe, Eye, ArrowLeft, Tag, X, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUpload from '../components/ImageUpload';
import MarkdownEditor from '../components/MarkdownEditor';

const BlogEditorPage = () => {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  
  const navigate = useNavigate();
  const { addToast } = useToast();

  // Blog states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState('draft'); // 'draft' | 'published'
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load existing blog for editing
  useEffect(() => {
    if (!editId) return;

    const fetchBlog = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/blogs/${editId}`);
        const { title: t, content: c, coverImage: ci, category: cat, tags: tg, status: st } = response.data;
        setTitle(t || '');
        setContent(c || '');
        setCoverImage(ci || '');
        setCategory(cat || 'General');
        setTags(tg || []);
        setStatus(st || 'draft');
      } catch (err) {
        addToast('Failed to load blog data', 'error');
        navigate('/blogs');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [editId, navigate, addToast]);

  // Tags interactions
  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const cleaned = tagInput.trim().replace(/,/g, '');
      if (cleaned && !tags.includes(cleaned)) {
        setTags([...tags, cleaned]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  // Autosave action callback (Triggered by MarkdownEditor child)
  const handleAutosave = useCallback(async () => {
    if (!title) return; // Prevent empty title auto-saves

    const blogData = {
      title,
      content,
      coverImage,
      category,
      tags,
      status, // keep current status
    };

    try {
      if (editId) {
        await api.put(`/blogs/${editId}`, blogData);
      } else {
        // Create draft first, then update URL params so subsequent autosaves edit instead of create new posts!
        const response = await api.post('/blogs', blogData);
        navigate(`/blogs/new?edit=${response.data._id}`, { replace: true });
      }
    } catch (err) {
      console.warn('Autosave failure:', err.message);
    }
  }, [editId, title, content, coverImage, category, tags, status, navigate]);

  // Save/Publish operation handler
  const handleSave = async (publishStatus = null) => {
    if (!title) {
      addToast('Please enter a blog title', 'error');
      return;
    }
    if (!content) {
      addToast('Please enter some blog content', 'error');
      return;
    }

    setSaving(true);
    const finalStatus = publishStatus || status;
    const blogData = {
      title,
      content,
      coverImage,
      category,
      tags,
      status: finalStatus,
    };

    try {
      if (editId) {
        await api.put(`/blogs/${editId}`, blogData);
        addToast(
          finalStatus === 'published' ? 'Blog published successfully!' : 'Draft updated.',
          'success'
        );
      } else {
        await api.post('/blogs', blogData);
        addToast(
          finalStatus === 'published' ? 'Blog published successfully!' : 'Draft created.',
          'success'
        );
      }
      navigate('/blogs');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to save blog post', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <p className="mt-4 text-xs font-semibold text-slate-400 tracking-widest uppercase">
          Loading Workspace...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/blogs')}
            className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display font-black text-2xl text-slate-900 dark:text-white">
              {editId ? 'Edit Article' : 'Create Article'}
            </h1>
            <p className="text-[11px] font-semibold text-slate-400">
              Notion inspired writing workspace
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900 text-xs font-bold rounded-xl text-slate-700 dark:text-slate-300 transition disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </button>
          
          <button
            onClick={() => handleSave('published')}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow hover:shadow-md transition active:scale-95 disabled:opacity-50"
          >
            <Globe className="h-4 w-4" />
            Publish
          </button>
        </div>
      </div>

      {/* Editor Details Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Meta Information */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            {/* Post Title */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Blog Title
              </label>
              <input
                type="text"
                placeholder="Enter a descriptive title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent text-slate-900 dark:text-white font-display font-extrabold text-2xl sm:text-3xl focus:outline-none placeholder-slate-300 dark:placeholder-slate-700 border-b border-slate-100 dark:border-slate-900 pb-2 focus:border-indigo-500/50 transition-colors"
                required
              />
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full max-w-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-700 dark:text-slate-300 font-semibold cursor-pointer"
              >
                <option value="General">General</option>
                <option value="Technology">Technology</option>
                <option value="Design">Design</option>
                <option value="Development">Development</option>
                <option value="Writing">Writing</option>
              </select>
            </div>

            {/* Tags Inputs */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Tags (Press Enter or comma to add)
              </label>
              <div className="flex flex-wrap gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
                {tags.map((tag, idx) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-lg border border-indigo-100/30"
                  >
                    <Tag className="h-3 w-3" />
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(idx)}
                      className="hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  placeholder={tags.length === 0 ? "Add tags..." : ""}
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  className="flex-1 min-w-[100px] bg-transparent outline-none border-none text-xs font-semibold px-1 text-slate-700 dark:text-slate-300"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Cover Image Upload Column */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-center">
          <ImageUpload
            value={coverImage}
            onChange={(url) => setCoverImage(url)}
            label="Post Cover Image"
          />
        </div>
      </div>

      {/* Embedded Notion Markdown Editor component */}
      <MarkdownEditor
        value={content}
        onChange={(val) => setContent(val)}
        onSave={handleAutosave}
        isSaving={saving}
      />
    </div>
  );
};

export default BlogEditorPage;
