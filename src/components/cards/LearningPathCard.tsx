import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { LearningPath } from '../../types';
import { ProgressBar } from '../common/ProgressBar';

interface LearningPathCardProps {
  path: LearningPath;
}

export const LearningPathCard: React.FC<LearningPathCardProps> = ({ path }) => {
  const navigate = useNavigate();

  const handleContinue = () => {
    if (path.videoId) {
      navigate(`/video/${path.videoId}`);
    } else {
      navigate(`/roadmaps`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle hover:shadow-card hover:border-slate-300 transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/50">
            <BookOpen className="w-3 h-3" />
            {path.category}
          </span>
          <span className="text-xs font-semibold text-slate-700 font-mono">
            {path.progress}%
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          {path.title}
        </h3>

        {/* Progress bar */}
        <div className="my-3">
          <ProgressBar progress={path.progress} size="md" variant="emerald" />
        </div>

        {/* Next lesson info */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 mt-3">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Next lesson
          </div>
          <div className="font-semibold text-sm text-slate-800 mt-0.5 flex items-center justify-between">
            <span className="truncate">{path.nextLessonTitle}</span>
            <span className="text-xs text-slate-400 font-normal ml-2 shrink-0 flex items-center gap-1">
              <Clock className="w-3 h-3" /> ~25m
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-2">
        <button
          onClick={handleContinue}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 active:scale-[0.99] transition-all shadow-sm group"
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
