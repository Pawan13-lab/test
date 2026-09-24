import React from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';

interface UnitBannerProps {
  unitIndex: number;
  title: string;
  description?: string;
  completedCount: number;
  totalCount: number;
}

const UNIT_PALETTES = [
  {
    bg: 'bg-emerald-600',
    border: 'border-emerald-700',
    tagBg: 'bg-emerald-700/60',
    tagText: 'text-emerald-100',
    accent: 'text-emerald-200'
  },
  {
    bg: 'bg-sky-600',
    border: 'border-sky-700',
    tagBg: 'bg-sky-700/60',
    tagText: 'text-sky-100',
    accent: 'text-sky-200'
  },
  {
    bg: 'bg-purple-600',
    border: 'border-purple-700',
    tagBg: 'bg-purple-700/60',
    tagText: 'text-purple-100',
    accent: 'text-purple-200'
  },
  {
    bg: 'bg-amber-600',
    border: 'border-amber-700',
    tagBg: 'bg-amber-700/60',
    tagText: 'text-amber-100',
    accent: 'text-amber-200'
  },
  {
    bg: 'bg-rose-600',
    border: 'border-rose-700',
    tagBg: 'bg-rose-700/60',
    tagText: 'text-rose-100',
    accent: 'text-rose-200'
  }
];

export const UnitBanner: React.FC<UnitBannerProps> = ({
  unitIndex,
  title,
  description,
  completedCount,
  totalCount
}) => {
  const palette = UNIT_PALETTES[unitIndex % UNIT_PALETTES.length];
  const isAllComplete = totalCount > 0 && completedCount === totalCount;

  return (
    <div className="w-full max-w-md mx-auto my-6 px-3">
      <div
        className={`w-full rounded-2xl p-4 sm:p-5 text-white shadow-md border-b-4 ${palette.bg} ${palette.border} transition-all`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wider ${palette.tagBg} ${palette.tagText}`}>
                Unit {unitIndex + 1}
              </span>
              {isAllComplete && (
                <span className="flex items-center gap-1 text-[11px] font-bold text-amber-200 bg-amber-900/40 px-2 py-0.5 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mastered
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-extrabold tracking-tight truncate text-white">
              {title}
            </h3>

            {description && (
              <p className={`text-xs mt-1 line-clamp-1 ${palette.accent}`}>
                {description}
              </p>
            )}
          </div>

          <div className="shrink-0 flex flex-col items-end">
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl ${palette.tagBg} text-xs font-bold`}>
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {completedCount}/{totalCount}
              </span>
            </div>
          </div>
        </div>

        {/* Small Unit Progress Bar */}
        <div className="w-full bg-black/20 rounded-full h-1.5 mt-3 overflow-hidden">
          <div
            className="bg-white h-full rounded-full transition-all duration-500"
            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
};
