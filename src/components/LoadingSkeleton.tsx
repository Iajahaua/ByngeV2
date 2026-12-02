import React from 'react';

interface LoadingSkeletonProps {
  variant?: 'hero' | 'carousel' | 'grid' | 'details';
  count?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ variant = 'grid', count = 6 }) => {
  if (variant === 'hero') {
    return (
      <div className="relative w-full h-[76vh] min-h-[540px] max-h-[820px] bg-[#0D1118] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090D] via-[#0D1118]/70 to-transparent" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 h-full flex flex-col justify-end pb-16 gap-4">
          <div className="h-3 w-40 bg-white/[0.08] rounded animate-pulse" />
          <div className="h-12 w-2/3 max-w-xl bg-white/[0.1] rounded-lg animate-pulse" />
          <div className="h-4 w-full max-w-lg bg-white/[0.06] rounded animate-pulse" />
          <div className="h-4 w-4/5 max-w-md bg-white/[0.06] rounded animate-pulse" />
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-36 bg-white/[0.12] rounded-xl animate-pulse" />
            <div className="h-12 w-36 bg-white/[0.07] rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'carousel') {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 bg-white/[0.08] rounded animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {Array.from({ length: count }).map((_, idx) => (
            <div key={idx} className="space-y-2.5">
              <div className="aspect-[2/3] rounded-xl bg-white/[0.06] animate-pulse" />
              <div className="h-4 w-4/5 bg-white/[0.08] rounded animate-pulse" />
              <div className="h-3 w-1/2 bg-white/[0.05] rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'details') {
    return (
      <div className="max-w-[1360px] mx-auto px-6 md:px-12 pt-28 pb-20 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10">
          <div className="aspect-[2/3] rounded-2xl bg-white/[0.07] animate-pulse" />
          <div className="space-y-4 pt-6">
            <div className="h-10 w-2/3 bg-white/[0.1] rounded-lg animate-pulse" />
            <div className="h-4 w-1/3 bg-white/[0.06] rounded animate-pulse" />
            <div className="h-24 w-full max-w-2xl bg-white/[0.06] rounded-lg animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="space-y-2.5">
          <div className="aspect-[2/3] rounded-xl bg-white/[0.06] animate-pulse" />
          <div className="h-4 w-4/5 bg-white/[0.08] rounded animate-pulse" />
          <div className="h-3 w-1/2 bg-white/[0.05] rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
};
