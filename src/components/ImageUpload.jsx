import React, { useState, useRef } from 'react';
import { UploadCloud, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import api, { BACKEND_URL } from '../services/api';
import { useToast } from '../context/ToastContext';

const ImageUpload = ({ value, onChange, label = 'Cover Image' }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const { addToast } = useToast();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const uploadFile = async (file) => {
    // Validate file is image
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file (PNG, JPG, WebP, GIF)', 'error');
      return;
    }

    // Limit size to 5MB
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image size exceeds 5MB limit', 'error');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await api.post('/blogs/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(response.data.url);
      addToast('Image uploaded successfully!', 'success');
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to upload image.';
      addToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0]);
    }
  };

  const handleRemove = (e) => {
    e.preventDefault();
    onChange('');
  };

  const getFullImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    return `${BACKEND_URL}${imagePath}`;
  };

  return (
    <div className="w-full">
      <span className="block text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-2">
        {label}
      </span>

      {value ? (
        /* Image Preview Mode */
        <div className="relative group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 h-64 bg-slate-900 flex items-center justify-center">
          <img
            src={getFullImageUrl(value)}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          {/* Overlay mask */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 bg-white text-slate-900 rounded-xl text-xs font-bold shadow hover:bg-slate-100 transition"
            >
              Replace
            </button>
            <button
              onClick={handleRemove}
              disabled={uploading}
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold shadow hover:bg-red-500 transition"
            >
              Remove
            </button>
          </div>

          {/* Uploading Spinner */}
          {uploading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
              <span className="text-white text-xs font-semibold">Uploading new image...</span>
            </div>
          )}
        </div>
      ) : (
        /* Empty Upload Trigger Dropzone */
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center h-64 bg-white/50 dark:bg-slate-900/50 hover:bg-white/80 dark:hover:bg-slate-900/80 ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/10'
              : 'border-slate-300 dark:border-slate-800 hover:border-indigo-500/50'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleChange}
            className="hidden"
            accept="image/*"
          />

          {uploading ? (
            <div className="flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
              <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                Uploading Image...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center mb-3">
                <UploadCloud className="h-6 w-6 text-indigo-500" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Drag and drop your image, or <span className="text-indigo-600 dark:text-indigo-400">browse</span>
              </p>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Supports JPG, PNG, WEBP up to 5MB
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
