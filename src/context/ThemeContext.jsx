import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });

  // Editor styling states
  const [editorFontSize, setEditorFontSize] = useState(() => {
    return localStorage.getItem('editorFontSize') || 'base'; // sm, base, lg, xl
  });

  const [editorTheme, setEditorTheme] = useState(() => {
    return localStorage.getItem('editorTheme') || 'github'; // github, monokai, dracula, nord
  });

  // Settings states
  const [autosaveEnabled, setAutosaveEnabled] = useState(() => {
    const saved = localStorage.getItem('autosaveEnabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    const saved = localStorage.getItem('notificationsEnabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Effect to apply HTML class for dark mode
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Sync state helpers
  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const updateEditorFontSize = (size) => {
    setEditorFontSize(size);
    localStorage.setItem('editorFontSize', size);
  };

  const updateEditorTheme = (t) => {
    setEditorTheme(t);
    localStorage.setItem('editorTheme', t);
  };

  const toggleAutosave = () => {
    setAutosaveEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('autosaveEnabled', JSON.stringify(next));
      return next;
    });
  };

  const toggleNotifications = () => {
    setNotificationsEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('notificationsEnabled', JSON.stringify(next));
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{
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
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
