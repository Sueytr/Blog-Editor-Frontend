import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 rounded-2xl overflow-hidden p-5 space-y-4 animate-pulse">
      {/* Cover image placeholder */}
      <div className="h-44 bg-slate-200 dark:bg-slate-800 rounded-xl w-full" />
      
      {/* Category & Status badges */}
      <div className="flex gap-2">
        <div className="h-4.5 bg-slate-200 dark:bg-slate-800 rounded-md w-16" />
        <div className="h-4.5 bg-slate-200 dark:bg-slate-800 rounded-md w-12" />
      </div>

      {/* Title lines */}
      <div className="space-y-2">
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-11/12" />
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3" />
      </div>

      {/* Paragraph line */}
      <div className="h-4.5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />

      {/* Divider */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-3" />

      {/* Footer */}
      <div className="flex justify-between items-center">
        {/* Author */}
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 bg-slate-200 dark:bg-slate-800 rounded-full" />
          <div className="space-y-1">
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-14" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-10" />
          </div>
        </div>
        {/* Stats */}
        <div className="flex gap-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-8" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-8" />
        </div>
      </div>
    </div>
  );
};

export const StatsSkeleton = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 rounded-2xl p-6 space-y-3 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-4.5 bg-slate-200 dark:bg-slate-800 rounded-md w-20" />
        <div className="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>
      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-16" />
      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
    </div>
  );
};

export const DetailSkeleton = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
      {/* Cover image placeholder */}
      <div className="h-72 sm:h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full" />

      {/* Meta header */}
      <div className="space-y-4">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-lg w-11/12" />
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-full" />
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-24" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-36" />
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 my-6" />

      {/* Paragraph blocks */}
      <div className="space-y-3">
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-11/12" />
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-4/5" />
      </div>
      <div className="space-y-3 pt-4">
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
      </div>
    </div>
  );
};
