import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-4 animate-pulse">
      <div className="h-5 bg-zinc-800 rounded-md w-1/3" />
      <div className="space-y-2">
        <div className="h-4 bg-zinc-800/60 rounded w-full" />
        <div className="h-4 bg-zinc-800/60 rounded w-5/6" />
        <div className="h-4 bg-zinc-800/60 rounded w-4/6" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="h-6 w-16 bg-zinc-800/80 rounded-full" />
        <div className="h-6 w-20 bg-zinc-800/80 rounded-full" />
      </div>
    </div>
  );
};

export const SkeletonMetrics: React.FC = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 space-y-3">
          <div className="h-4 w-1/2 bg-zinc-800/60 rounded" />
          <div className="h-8 w-3/4 bg-zinc-800 rounded-md" />
        </div>
      ))}
    </div>
  );
};
