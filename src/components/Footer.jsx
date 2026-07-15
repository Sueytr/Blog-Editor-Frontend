import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200/50 dark:border-slate-800/50 py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
            M
          </div>
          <span className="font-display font-bold text-sm text-slate-800 dark:text-slate-200">
            MD Blog Generator
          </span>
        </div>

        {/* Copyright */}
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          &copy; {currentYear} Markdown Blog Generator. All rights reserved. Built with MERN.
        </p>

        {/* Links */}
        <div className="flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Features
          </Link>
          <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Terms
          </a>
          <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Privacy
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
