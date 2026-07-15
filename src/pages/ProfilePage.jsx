import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, Mail, BookOpen, Key, Upload, FileText, CheckCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import api, { BACKEND_URL } from '../services/api';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  // Profile data states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Personal statistics
  const [stats, setStats] = useState({ total: 0, drafts: 0, published: 0 });
  const fileInputRef = useRef(null);

  // Sync state with user data
  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      if (user.avatar) {
        setAvatarPreview(user.avatar.startsWith('http') ? user.avatar : `${BACKEND_URL}${user.avatar}`);
      }
    }
  }, [user]);

  // Load blog statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/blogs?myBlogs=true&limit=100');
        const blogs = response.data.blogs || [];
        setStats({
          total: blogs.length,
          drafts: blogs.filter((b) => b.status === 'draft').length,
          published: blogs.filter((b) => b.status === 'published').length,
        });
      } catch (err) {
        console.error('Failed to load blog statistics:', err);
      }
    };
    fetchStats();
  }, []);

  const handleAvatarChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!username || !email) {
      addToast('Username and Email are required', 'error');
      return;
    }

    setUpdatingProfile(true);
    const updateData = { username, email, bio };
    if (avatar) {
      updateData.avatar = avatar; // Will be parsed in FormData
    }

    const success = await updateProfile(updateData);
    setUpdatingProfile(false);
    if (success) {
      setAvatar(null); // Clear selected file handle
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      addToast('Please fill in all password fields', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('New passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('New password must be at least 6 characters long', 'error');
      return;
    }

    setUpdatingPassword(true);
    try {
      // Send updates to backend profile router
      await api.put('/auth/profile', {
        password: newPassword,
      });
      addToast('Password changed successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update password', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-8 flex flex-col">
      {/* Title */}
      <div>
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white">
          My Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold mt-1">
          Manage your personal details, avatar, credentials, and track writing stats.
        </p>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Blogs</span>
            <h3 className="font-display font-black text-2xl text-slate-900 dark:text-white mt-1">{stats.total}</h3>
          </div>
          <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl flex items-center justify-center text-indigo-500">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Published Blogs</span>
            <h3 className="font-display font-black text-2xl text-slate-900 dark:text-white mt-1">{stats.published}</h3>
          </div>
          <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center text-emerald-500">
            <CheckCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Drafts Count</span>
            <h3 className="font-display font-black text-2xl text-slate-900 dark:text-white mt-1">{stats.drafts}</h3>
          </div>
          <div className="h-10 w-10 bg-purple-50 dark:bg-purple-950/40 rounded-xl flex items-center justify-center text-purple-500">
            <FileText className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Edit forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Settings form */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 space-y-6">
          <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3">
            Profile Settings
          </h3>
          
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            {/* Avatar section */}
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="relative">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={username}
                    className="h-20 w-20 rounded-full object-cover border border-slate-200 dark:border-slate-800"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold border border-indigo-400">
                    {username ? username.slice(0, 2).toUpperCase() : '?'}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow border border-white dark:border-slate-900 transition"
                  title="Upload avatar"
                >
                  <Upload className="h-3.5 w-3.5" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAvatarChange}
                  className="hidden"
                  accept="image/*"
                />
              </div>
              <div className="text-center sm:text-left space-y-1">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Profile Picture</h4>
                <p className="text-[10px] text-slate-400 font-medium">
                  JPG, PNG, GIF files up to 2MB allowed.
                </p>
              </div>
            </div>

            {/* Simple parameters inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-800 dark:text-slate-250 font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-800 dark:text-slate-250 font-semibold"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Bio (Max 300 characters)
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={300}
                placeholder="Write a brief bio..."
                className="w-full h-24 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition resize-none text-slate-700 dark:text-slate-350 font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={updatingProfile}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {updatingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </button>
          </form>
        </div>

        {/* Change Credentials Form */}
        <div className="glass-panel rounded-2xl p-6 space-y-6 self-start">
          <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3">
            Change Password
          </h3>
          
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-800 dark:text-slate-200 font-semibold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-800 dark:text-slate-200 font-semibold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs focus:border-indigo-500 transition text-slate-800 dark:text-slate-200 font-semibold"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={updatingPassword}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {updatingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
