import React from 'react';
import { Sparkles, Trophy, Gift, Award, Flame } from 'lucide-react';

interface PathDecorationProps {
  type: 'chest' | 'trophy' | 'star' | 'milestone' | 'checkpoint';
  side?: 'left' | 'right' | 'center';
  label?: string;
  completed?: boolean;
}

export const PathDecorations: React.FC<PathDecorationProps> = ({
  type,
  side = 'right',
  label,
  completed = false
}) => {
  const getSideStyles = () => {
    switch (side) {
      case 'left':
        return '-translate-x-24 sm:-translate-x-32';
      case 'right':
        return 'translate-x-24 sm:translate-x-32';
      case 'center':
      default:
        return 'translate-x-0';
    }
  };

  const renderIcon = () => {
    switch (type) {
      case 'chest':
        return (
          <div className="relative group cursor-pointer transition-transform hover:scale-105 active:scale-95">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-b-4 shadow-md transition-colors ${
              completed
                ? 'bg-amber-400 border-amber-600 text-amber-950'
                : 'bg-amber-100 border-amber-300 text-amber-700'
            }`}>
              <Gift className="w-7 h-7 drop-shadow-sm" />
            </div>
            {label && (
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-500 whitespace-nowrap bg-white/90 px-2 py-0.5 rounded-full border border-slate-200 shadow-xs">
                {label}
              </span>
            )}
          </div>
        );
      case 'trophy':
        return (
          <div className="relative group cursor-pointer transition-transform hover:scale-105 active:scale-95">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-b-4 shadow-md transition-colors ${
              completed
                ? 'bg-yellow-400 border-yellow-600 text-yellow-950'
                : 'bg-yellow-100 border-yellow-300 text-yellow-700'
            }`}>
              <Trophy className="w-7 h-7 drop-shadow-sm" />
            </div>
            {label && (
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-500 whitespace-nowrap bg-white/90 px-2 py-0.5 rounded-full border border-slate-200 shadow-xs">
                {label}
              </span>
            )}
          </div>
        );
      case 'checkpoint':
        return (
          <div className="relative group cursor-pointer transition-transform hover:scale-105 active:scale-95">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-b-4 shadow-md transition-colors ${
              completed
                ? 'bg-emerald-500 border-emerald-700 text-white'
                : 'bg-emerald-100 border-emerald-300 text-emerald-700'
            }`}>
              <Flame className="w-7 h-7 drop-shadow-sm" />
            </div>
            {label && (
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-500 whitespace-nowrap bg-white/90 px-2 py-0.5 rounded-full border border-slate-200 shadow-xs">
                {label}
              </span>
            )}
          </div>
        );
      case 'star':
      case 'milestone':
      default:
        return (
          <div className="relative group cursor-pointer transition-transform hover:scale-105 active:scale-95">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-b-4 shadow-md transition-colors ${
              completed
                ? 'bg-purple-500 border-purple-700 text-white'
                : 'bg-purple-100 border-purple-300 text-purple-700'
            }`}>
              <Sparkles className="w-7 h-7 drop-shadow-sm" />
            </div>
            {label && (
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-500 whitespace-nowrap bg-white/90 px-2 py-0.5 rounded-full border border-slate-200 shadow-xs">
                {label}
              </span>
            )}
          </div>
        );
    }
  };

  return (
    <div className={`my-6 flex items-center justify-center ${getSideStyles()}`}>
      {renderIcon()}
    </div>
  );
};
