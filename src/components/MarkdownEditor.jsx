import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css'; // Premium dark styling for code block rendering
// Load languages for syntax highlighting
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-bash';

import {
  Bold, Italic, Strikethrough, Heading1, Heading2, Heading3,
  Link as LinkIcon, Image as ImageIcon, Code, Quote, List, ListOrdered,
  CheckSquare, Table as TableIcon, HelpCircle, Columns, Eye, Edit3,
  Maximize2, Minimize2, Undo2, Redo2, Smile, Loader2, Save
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const EMOJIS = ['📝', '✨', '🚀', '💡', '🔥', '⚠️', '✅', '❌', '🎨', '🎉', '❤️', '👍', '💻', '⭐', '📌'];

const MarkdownEditor = ({ value, onChange, onSave, isSaving }) => {
  const { editorFontSize, editorTheme, autosaveEnabled } = useTheme();
  const { addToast } = useToast();
  
  const [viewMode, setViewMode] = useState('split'); // 'edit' | 'preview' | 'split'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  // Undo/Redo History Stacks
  const [history, setHistory] = useState([value]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isHistoryUpdate = useRef(false);

  // Autosave Status
  const [autosaveStatus, setAutosaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved'
  
  const textareaRef = useRef(null);
  const previewRef = useRef(null);

  // Trigger PrismJS syntax highlighting whenever content changes/viewMode changes
  useEffect(() => {
    Prism.highlightAll();
  }, [value, viewMode]);

  // Sync state changes with history
  const updateValueAndHistory = useCallback((newValue) => {
    onChange(newValue);

    if (isHistoryUpdate.current) {
      isHistoryUpdate.current = false;
      return;
    }

    // Debounce pushing history if last change was very recent, otherwise push new state
    setHistory((prev) => {
      const nextHistory = prev.slice(0, historyIndex + 1);
      // Only push if content is actually different
      if (nextHistory[nextHistory.length - 1] !== newValue) {
        setHistoryIndex(nextHistory.length);
        return [...nextHistory, newValue];
      }
      return prev;
    });
  }, [historyIndex, onChange]);

  // Undo Handler
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      isHistoryUpdate.current = true;
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      onChange(history[prevIndex]);
      textareaRef.current?.focus();
    }
  }, [historyIndex, history, onChange]);

  // Redo Handler
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      isHistoryUpdate.current = true;
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      onChange(history[nextIndex]);
      textareaRef.current?.focus();
    }
  }, [historyIndex, history, onChange]);

  // Insert helper utility
  const insertText = useCallback((beforeText, afterText = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selection = textarea.value.substring(start, end);
    
    const replacement = beforeText + (selection || '') + afterText;
    const newValue = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    
    updateValueAndHistory(newValue);

    // Refocus and place cursor
    setTimeout(() => {
      textarea.focus();
      const selectionOffset = beforeText.length + selection.length + afterText.length;
      textarea.setSelectionRange(start + beforeText.length, start + selectionOffset);
    }, 0);
  }, [updateValueAndHistory]);

  // Toolbar action mapping
  const handleFormat = useCallback((type) => {
    switch (type) {
      case 'bold':
        insertText('**', '**');
        break;
      case 'italic':
        insertText('*', '*');
        break;
      case 'strikethrough':
        insertText('~~', '~~');
        break;
      case 'h1':
        insertText('# ', '');
        break;
      case 'h2':
        insertText('## ', '');
        break;
      case 'h3':
        insertText('### ', '');
        break;
      case 'link':
        insertText('[', '](url)');
        break;
      case 'image':
        insertText('![Alt Text](', ')');
        break;
      case 'code':
        insertText('```javascript\n', '\n```');
        break;
      case 'quote':
        insertText('> ', '');
        break;
      case 'list':
        insertText('- ', '');
        break;
      case 'list-ordered':
        insertText('1. ', '');
        break;
      case 'task':
        insertText('- [ ] ', '');
        break;
      case 'table':
        insertText('\n| Header 1 | Header 2 |\n| -------- | -------- |\n| Cell 1   | Cell 2   |\n');
        break;
      default:
        break;
    }
  }, [insertText]);

  // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case 'b':
            e.preventDefault();
            handleFormat('bold');
            break;
          case 'i':
            e.preventDefault();
            handleFormat('italic');
            break;
          case 'z':
            e.preventDefault();
            handleUndo();
            break;
          case 'y':
            e.preventDefault();
            handleRedo();
            break;
          case 's':
            e.preventDefault();
            if (onSave) {
              onSave();
              addToast('Draft saved successfully', 'success');
            }
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFormat, handleUndo, handleRedo, onSave, addToast]);

  // Autosave interval
  useEffect(() => {
    if (!autosaveEnabled || !onSave) return;

    const interval = setInterval(async () => {
      setAutosaveStatus('saving');
      try {
        await onSave();
        setAutosaveStatus('saved');
        setTimeout(() => setAutosaveStatus('idle'), 3000);
      } catch (err) {
        setAutosaveStatus('idle');
        console.error('Autosave failed:', err);
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [autosaveEnabled, onSave, value]);

  // Drag and Drop Images inside Editor
  const handleImageDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleImageDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith('image/')) return;
      
      const formData = new FormData();
      formData.append('image', file);
      
      addToast('Uploading image to markdown...', 'info');
      try {
        const response = await api.post('/blogs/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const imageUrl = response.data.url;
        insertText(`![${file.name}](${imageUrl})`);
        addToast('Image uploaded and inserted!', 'success');
      } catch (error) {
        addToast('Failed to upload drag-and-drop image.', 'error');
      }
    }
  };

  // Text Stats Calculators
  const getStats = () => {
    const text = value || '';
    const charCount = text.length;
    const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    // Reading time: ~200 WPM
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

    return { charCount, wordCount, readingTime };
  };

  const { charCount, wordCount, readingTime } = getStats();

  // Font size styles mapping
  const getFontSizeClass = () => {
    switch (editorFontSize) {
      case 'sm': return 'text-sm';
      case 'lg': return 'text-lg';
      case 'xl': return 'text-xl';
      default: return 'text-base';
    }
  };

  // Editor background styling mapping
  const getEditorThemeClass = () => {
    switch (editorTheme) {
      case 'monokai': return 'bg-[#272822] text-[#F8F8F2] caret-white font-mono';
      case 'dracula': return 'bg-[#282a36] text-[#f8f8f2] caret-white font-mono';
      case 'nord': return 'bg-[#2e3440] text-[#d8dee9] caret-white font-mono';
      default: return 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans'; // GitHub theme/default
    }
  };

  return (
    <div className={`flex flex-col border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden glass-panel h-[600px] transition-all duration-300 ${
      isFullscreen ? 'fixed inset-4 z-50 h-[calc(100vh-32px)]' : 'relative'
    }`}>
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 p-3 border-b border-slate-200/60 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/20">
        {/* Left section: Formatting */}
        <div className="flex flex-wrap items-center gap-1">
          <button onClick={() => handleFormat('bold')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Bold (Ctrl+B)">
            <Bold className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('italic')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Italic (Ctrl+I)">
            <Italic className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('strikethrough')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Strikethrough">
            <Strikethrough className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

          <button onClick={() => handleFormat('h1')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold" title="H1">
            <Heading1 className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('h2')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold" title="H2">
            <Heading2 className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('h3')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold" title="H3">
            <Heading3 className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

          <button onClick={() => handleFormat('link')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Link">
            <LinkIcon className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('image')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Insert Image Tag">
            <ImageIcon className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('code')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Code Block">
            <Code className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('quote')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Quote">
            <Quote className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

          <button onClick={() => handleFormat('list')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Bullet List">
            <List className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('list-ordered')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Numbered List">
            <ListOrdered className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('task')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Task List">
            <CheckSquare className="h-4 w-4" />
          </button>
          <button onClick={() => handleFormat('table')} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="Table Structure">
            <TableIcon className="h-4 w-4" />
          </button>

          {/* Emoji Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Emoji"
            >
              <Smile className="h-4 w-4" />
            </button>
            {showEmojiPicker && (
              <div className="absolute left-0 mt-1.5 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl flex gap-1 z-30">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      insertText(emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="text-lg hover:scale-125 transition p-1"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right section: Control Views, Fullscreen, Cheat Sheet */}
        <div className="flex items-center gap-1.5 mt-2 sm:mt-0">
          {/* History undo/redo */}
          <button
            onClick={handleUndo}
            disabled={historyIndex === 0}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

          {/* View Selection Toggle */}
          <div className="flex bg-slate-200/50 dark:bg-slate-850 p-0.5 rounded-xl border border-slate-200/50 dark:border-slate-850">
            <button
              onClick={() => setViewMode('edit')}
              className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === 'edit'
                  ? 'bg-white dark:bg-slate-800 shadow text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-slate-800 shadow text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Columns className="h-3.5 w-3.5" />
              Split
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === 'preview'
                  ? 'bg-white dark:bg-slate-800 shadow text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          </div>

          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

          {/* Cheat Sheet Toggle */}
          <button
            onClick={() => setShowCheatSheet(!showCheatSheet)}
            className={`p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition ${
              showCheatSheet ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300'
            }`}
            title="Markdown Cheat Sheet"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Editor Body Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Side: Input Textarea */}
        {(viewMode === 'edit' || viewMode === 'split') && (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => updateValueAndHistory(e.target.value)}
            onDragOver={handleImageDrag}
            onDrop={handleImageDrop}
            placeholder="Type your markdown here... Drag & drop images directly inside to embed them."
            className={`flex-1 h-full resize-none p-6 outline-none border-r border-slate-200/50 dark:border-slate-800/50 leading-relaxed font-mono ${getFontSizeClass()} ${getEditorThemeClass()}`}
          />
        )}

        {/* Right Side: Rendered Live Markdown Preview */}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div
            ref={previewRef}
            className="flex-1 h-full overflow-y-auto p-6 bg-slate-50/30 dark:bg-slate-950/20 prose-markdown max-w-none"
          >
            {value ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 italic">
                Your rendered preview will appear here...
              </div>
            )}
          </div>
        )}

        {/* Markdown Cheat Sheet Sidebar Overlay */}
        {showCheatSheet && (
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-40 p-5 overflow-y-auto text-slate-700 dark:text-slate-300">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h4 className="font-display font-bold text-sm">Markdown Cheat Sheet</h4>
              <button
                onClick={() => setShowCheatSheet(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>
            <div className="space-y-4 text-xs">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white mb-1">Headers</p>
                <code className="block bg-slate-100 dark:bg-slate-800 p-1.5 rounded"># H1 | ## H2 | ### H3</code>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white mb-1">Emphasis</p>
                <code className="block bg-slate-100 dark:bg-slate-800 p-1.5 rounded">**bold** | *italic* | ~~strike~~</code>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white mb-1">Lists</p>
                <code className="block bg-slate-100 dark:bg-slate-800 p-1.5 rounded">- bullet | 1. ordered | - [ ] task</code>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white mb-1">Code & Blockquotes</p>
                <code className="block bg-slate-100 dark:bg-slate-800 p-1.5 rounded">`inline code` | &gt; Blockquote</code>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white mb-1">Links & Images</p>
                <code className="block bg-slate-100 dark:bg-slate-800 p-1.5 rounded">[Text](url) | ![Alt](image_url)</code>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white mb-1">Tables</p>
                <pre className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded font-mono leading-tight">
{`| Title | Description |
| ----- | ----------- |
| Text  | Text        |`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editor Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/20 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span>Words: <strong>{wordCount}</strong></span>
          <span>Chars: <strong>{charCount}</strong></span>
          <span>Read Time: <strong>{readingTime} min</strong></span>
        </div>

        {/* Autosave & Save Status Indicator */}
        <div className="flex items-center gap-2">
          {autosaveEnabled && (
            <div className="flex items-center gap-1.5">
              {autosaveStatus === 'saving' && (
                <>
                  <Loader2 className="h-3 w-3 text-indigo-500 animate-spin" />
                  <span>Autosaving...</span>
                </>
              )}
              {autosaveStatus === 'saved' && <span className="text-emerald-500">Draft Autosaved</span>}
              {autosaveStatus === 'idle' && <span>Autosave active</span>}
              <div className="h-3 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
            </div>
          )}

          {isSaving ? (
            <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Saving...</span>
          ) : (
            <button
              onClick={() => {
                if (onSave) {
                  onSave();
                  addToast('Draft saved successfully', 'success');
                }
              }}
              className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              <Save className="h-3 w-3" />
              Save Draft
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarkdownEditor;
