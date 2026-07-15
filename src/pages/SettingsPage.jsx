import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Eye, Moon, Settings, Volume2, Save, Type, Sun } from 'lucide-react';

const SettingsPage = () => {
  const {
    theme,
    toggleTheme,
    editorFontSize,
    updateEditorFontSize,
    editorTheme,
    updateEditorTheme,
    autosaveEnabled,
    toggleAutosave,
    notificationsEnabled,
    toggleNotifications,
  } = useTheme();

  return (
    <div className="space-y-6 flex flex-col max-w-3xl">
      {/* Title */}
      <div>
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white">
          System Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-semibold mt-1">
          Adjust theme preferences, configure editor layouts, and manage automated saving routines.
        </p>
      </div>

      <div className="glass-panel rounded-2xl border border-slate-200/50 dark:border-slate-800/50 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {/* Dark mode */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Moon className="h-4.5 w-4.5 text-indigo-500" />
              Dark Mode Theme
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-md">
              Toggle between standard Light mode or premium Slate dark mode layouts.
            </p>
          </div>
          <button
            onClick={toggleTheme}
            className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 self-start sm:self-auto ${
              theme === 'dark' ? 'bg-indigo-600 justify-end' : 'bg-slate-350 justify-start bg-slate-300'
            }`}
          >
            <div className="bg-white w-5 h-5 rounded-full shadow flex items-center justify-center text-[10px] select-none font-bold">
              {theme === 'dark' ? '🌙' : '☀️'}
            </div>
          </button>
        </div>

        {/* Editor Font size */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Type className="h-4.5 w-4.5 text-purple-500" />
              Editor Font Size
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-md">
              Adjust the typing textarea size within the Notion blog editor.
            </p>
          </div>
          <select
            value={editorFontSize}
            onChange={(e) => updateEditorFontSize(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer min-w-[120px]"
          >
            <option value="sm">Small</option>
            <option value="base">Normal</option>
            <option value="lg">Large</option>
            <option value="xl">Extra Large</option>
          </select>
        </div>

        {/* Editor Theme selection */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Eye className="h-4.5 w-4.5 text-emerald-500" />
              Editor Base Theme
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-md">
              Change color templates and text styles for syntax editor containers.
            </p>
          </div>
          <select
            value={editorTheme}
            onChange={(e) => updateEditorTheme(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 outline-none text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer min-w-[120px]"
          >
            <option value="github">GitHub Simple</option>
            <option value="monokai">Monokai Dark</option>
            <option value="dracula">Dracula Dark</option>
            <option value="nord">Nord Frost</option>
          </select>
        </div>

        {/* Autosave Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Save className="h-4.5 w-4.5 text-amber-500" />
              Autosave Drafts
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-md">
              Automatically save article edits to the server every 30 seconds.
            </p>
          </div>
          <button
            onClick={toggleAutosave}
            className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 self-start sm:self-auto ${
              autosaveEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <div className="bg-white w-5 h-5 rounded-full shadow" />
          </button>
        </div>

        {/* Toast alerts toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Volume2 className="h-4.5 w-4.5 text-pink-500" />
              Toast Notifications
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-md">
              Enable popup alerts for successful publishes, saves, or validation alerts.
            </p>
          </div>
          <button
            onClick={toggleNotifications}
            className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 self-start sm:self-auto ${
              notificationsEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <div className="bg-white w-5 h-5 rounded-full shadow" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
