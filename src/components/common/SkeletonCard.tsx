import React from 'react';

interface SkeletonCardProps {
  count?: number;
}

/** A single pulsing skeleton that matches VideoCard dimensions. */
const SingleSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse">
    {/* Thumbnail placeholder */}
    <div className="aspect-video w-full bg-slate-200" />
    {/* Content */}
    <div className="p-4 space-y-3">
      {/* Topic + duration row */}
      <div className="flex items-center gap-2">
        <div className="h-4 w-24 bg-slate-200 rounded-md" />
        <div className="h-4 w-12 bg-slate-100 rounded-md" />
      </div>
      {/* Title */}
      <div className="space-y-1.5">
        <div className="h-4 w-full bg-slate-200 rounded-md" />
        <div className="h-4 w-4/5 bg-slate-200 rounded-md" />
      </div>
      {/* Channel */}
      <div className="h-3 w-32 bg-slate-100 rounded-md" />
      {/* Description */}
      <div className="space-y-1">
        <div className="h-3 w-full bg-slate-100 rounded-md" />
        <div className="h-3 w-3/4 bg-slate-100 rounded-md" />
      </div>
      {/* Buttons */}
      <div className="pt-2 border-t border-slate-100 flex gap-2">
        <div className="h-8 flex-1 bg-slate-200 rounded-xl" />
        <div className="h-8 w-24 bg-slate-100 rounded-xl" />
      </div>
    </div>
  </div>
);

/** Renders `count` skeleton cards in a responsive grid. */
export const SkeletonCardGrid: React.FC<SkeletonCardProps> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
    {Array.from({ length: count }).map((_, i) => (
      <SingleSkeleton key={i} />
    ))}
  </div>
);
