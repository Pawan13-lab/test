import React from 'react';
import { Check, Lock, Play, CircleDot, Clock, ArrowRight, Video as VideoIcon } from 'lucide-react';
import { RoadmapNode as RoadmapNodeType, Roadmap } from '../../types';
import { ProgressBar } from '../common/ProgressBar';
import { useLearning } from '../../context/LearningContext';

interface RoadmapNodeProps {
  node: RoadmapNodeType;
  roadmap: Roadmap;
  index: number;
  isLast: boolean;
  onClick: (node: RoadmapNodeType) => void;
}

export const RoadmapNode: React.FC<RoadmapNodeProps> = ({
  node,
  roadmap,
  index,
  isLast,
  onClick
}) => {
  const { getNodeStatus, getNodeProgress, progress } = useLearning();

  const status = getNodeStatus(node, roadmap);
  const nodeProgress = getNodeProgress(node);

  const isCompleted = status === 'completed';
  const isInProgress = status === 'in_progress';
  const isAvailable = status === 'available';
  const isLocked = status === 'locked';

  const attachedVideos = node.videos || [];
  const videoCount = attachedVideos.length + (node.videoId && !attachedVideos.some(v => v.id === node.videoId) ? 1 : 0);
  const completedVideoCount = attachedVideos.filter(v => progress.completedVideos.includes(v.id)).length +
    (node.videoId && !attachedVideos.some(v => v.id === node.videoId) && progress.completedVideos.includes(node.videoId) ? 1 : 0);

  const getStatusBadge = () => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
            Completed
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
            In Progress
          </span>
        );
      case 'available':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
            <CircleDot className="w-3.5 h-3.5 text-sky-500" />
            Available
          </span>
        );
      case 'locked':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
            <Lock className="w-3 h-3 text-slate-400" />
            Locked
          </span>
        );
    }
  };

  const getNodeStyles = () => {
    if (isCompleted) {
      return 'bg-white border-emerald-200/90 shadow-subtle hover:border-emerald-300 hover:shadow-card';
    }
    if (isInProgress) {
      return 'bg-white border-indigo-400 shadow-card ring-2 ring-indigo-500/20 hover:border-indigo-500 scale-[1.01]';
    }
    if (isAvailable) {
      return 'bg-white border-slate-200/90 shadow-subtle hover:border-slate-300 hover:shadow-card';
    }
    // locked
    return 'bg-slate-50/90 border-slate-200/60 opacity-80 hover:opacity-95 hover:bg-slate-50/95';
  };

  const getIconContainer = () => {
    if (isCompleted) {
      return 'bg-emerald-500 text-white ring-4 ring-emerald-100';
    }
    if (isInProgress) {
      return 'bg-indigo-600 text-white ring-4 ring-indigo-100 animate-pulse';
    }
    if (isAvailable) {
      return 'bg-sky-500 text-white ring-4 ring-sky-100';
    }
    return 'bg-slate-200 text-slate-400 ring-4 ring-slate-100';
  };

  return (
    <div className="relative flex flex-col items-center w-full">
      {/* Node Card */}
      <div
        onClick={() => onClick(node)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick(node);
          }
        }}
        className={`w-full max-w-xl rounded-2xl p-5 border transition-all duration-200 cursor-pointer ${getNodeStyles()} focus:outline-none focus:ring-2 focus:ring-emerald-500/50`}
      >
        <div className="flex items-start gap-4">
          {/* Node Icon Status Pill */}
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-transform ${getIconContainer()}`}
          >
            {isCompleted && <Check className="w-5 h-5 stroke-[2.5]" />}
            {isInProgress && <Play className="w-5 h-5 fill-current ml-0.5" />}
            {isAvailable && <CircleDot className="w-5 h-5" />}
            {isLocked && <Lock className="w-4 h-4" />}
          </div>

          {/* Node Details */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-400">
                  Step 0{index + 1}
                </span>
                {node.difficulty && (
                  <span className="text-[10px] font-semibold px-2 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200/80">
                    {node.difficulty}
                  </span>
                )}
              </div>
              {getStatusBadge()}
            </div>

            <h4 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {node.title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
              {node.description || node.subtitle}
            </p>

            {/* Progress Bar for In-Progress or Completed */}
            {(isInProgress || isCompleted) && (
              <div className="mt-3 pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
                  <span>Module Progress</span>
                  <span className="font-mono">{nodeProgress}%</span>
                </div>
                <ProgressBar
                  progress={nodeProgress}
                  size="sm"
                  variant={isCompleted ? 'emerald' : 'indigo'}
                />
              </div>
            )}

            {/* Footer metadata */}
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-medium pt-1 border-t border-slate-50">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  ~{node.estimatedMinutes} mins
                </span>
                {videoCount > 0 && (
                  <span className="flex items-center gap-1 text-slate-600">
                    <VideoIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {completedVideoCount}/{videoCount} {videoCount === 1 ? 'lesson' : 'lessons'}
                    </span>
                  </span>
                )}
              </div>

              <span className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                isLocked ? 'text-slate-400' : 'text-slate-700 hover:text-emerald-700'
              }`}>
                <span>{isLocked ? 'View Requirements' : 'View Module'}</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Connecting Vertical Line & Arrow */}
      {!isLast && (
        <div className="flex flex-col items-center my-2.5 pointer-events-none">
          <div className="w-0.5 h-8 bg-slate-300" />
          <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-slate-400 rotate-45 -mt-2" />
        </div>
      )}
    </div>
  );
};
