import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="rounded-2xl bg-zinc-900/60 border border-white/5 p-3 space-y-3 animate-pulse">
      <div className="w-full h-56 sm:h-64 rounded-xl bg-zinc-800/80" />
      <div className="space-y-2">
        <div className="h-4 bg-zinc-800 rounded-md w-3/4" />
        <div className="h-3 bg-zinc-800/60 rounded-md w-1/2" />
        <div className="flex gap-2 pt-1">
          <div className="h-3 bg-zinc-800/40 rounded-full w-12" />
          <div className="h-3 bg-zinc-800/40 rounded-full w-12" />
        </div>
      </div>
    </div>
  );
};

export const SkeletonHero: React.FC = () => {
  return (
    <div className="w-full h-80 sm:h-[420px] rounded-3xl bg-zinc-900/60 border border-white/5 animate-pulse p-6 sm:p-10 flex flex-col justify-end space-y-4">
      <div className="h-4 bg-zinc-800 rounded-md w-32" />
      <div className="h-8 sm:h-12 bg-zinc-800 rounded-lg w-2/3" />
      <div className="h-4 bg-zinc-800/60 rounded-md w-1/2" />
      <div className="flex gap-3 pt-2">
        <div className="h-10 bg-zinc-800 rounded-xl w-32" />
        <div className="h-10 bg-zinc-800/60 rounded-xl w-32" />
      </div>
    </div>
  );
};
