import React, { useEffect, useRef } from 'react';
import { RoadmapNode, Roadmap, NodeStatus } from '../../types';
import { Play, Check, Clock, Video as VideoIcon, Sparkles, X, ChevronRight } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

interface NodePopoverProps {
  node: RoadmapNode;
  roadmap: Roadmap;
  status: NodeStatus;
  progressPercent: number;
  isOpen: boolean;
  onClose: () => void;
  onOpenModal: (node: RoadmapNode) => void;
}

export const NodePopover: React.FC<NodePopoverProps> = ({
  node,
  roadmap,
  status,
  progressPercent,
  isOpen,
  onClose,
  onOpenModal
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const { progress } = useLearning();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    // Delay slightly to prevent the immediate click from triggering outside-click
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 50);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      clearTimeout(timer);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const attachedVideos = node.videos || [];
  const videoCount = attachedVideos.length + (node.videoId && !attachedVideos.some(v => v.id === node.videoId) ? 1 : 0);
  const completedVideoCount = attachedVideos.filter(v => progress.completedVideos.includes(v.id)).length +
    (node.videoId && !attachedVideos.some(v => v.id === node.videoId) && progress.completedVideos.includes(node.videoId) ? 1 : 0);

  const getDifficultyBadge = () => {
    switch (node.difficulty) {
      case 'Advanced':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Advanced</span>;
      case 'Intermediate':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">Intermediate</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">Beginner</span>;
    }
  };

  const getButtonContent = () => {
    switch (status) {
      case 'completed':
        return {
          text: 'PRACTICE / REVIEW',
          icon: <Sparkles className="w-4 h-4" />,
          btnClass: 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 border-b-4 border-emerald-700 text-white'
        };
      case 'in_progress':
        return {
          text: 'CONTINUE LESSON',
          icon: <Play className="w-4 h-4 fill-white" />,
          btnClass: 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 border-b-4 border-emerald-700 text-white animate-pulse'
        };
      case 'available':
        return {
          text: 'START LESSON',
          icon: <Play className="w-4 h-4 fill-white" />,
          btnClass: 'bg-sky-500 hover:bg-sky-600 active:bg-sky-700 border-b-4 border-sky-700 text-white'
        };
      case 'locked':
      default:
        return {
          text: 'LOCKED',
          icon: null,
          btnClass: 'bg-slate-300 text-slate-500 cursor-not-allowed border-b-4 border-slate-400'
        };
    }
  };

  const btn = getButtonContent();

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Lesson details: ${node.title}`}
      className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 z-50 w-72 sm:w-80 bg-white rounded-2xl p-4 shadow-elevated border-2 border-slate-200 animate-popIn text-left"
    >
      {/* Popover Arrow pointing down to node */}
      <div
        className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-white -mt-0.5 drop-shadow-xs"
        aria-hidden="true"
      />
      <div
        className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-[9px] border-x-transparent border-t-[9px] border-t-slate-200 -z-10"
        aria-hidden="true"
      />

      {/* Header with Title & Close button */}
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex-1 pr-1">
          <div className="flex items-center gap-1.5 mb-1">
            {getDifficultyBadge()}
            {node.estimatedMinutes && (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Clock className="w-3 h-3 text-slate-400" />
                {node.estimatedMinutes}m
              </span>
            )}
          </div>
          <h4 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug line-clamp-2">
            {node.title}
          </h4>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body / Description */}
      {node.description && (
        <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
          {node.description}
        </p>
      )}

      {/* Video stats */}
      <div className="flex items-center justify-between mt-3 text-xs font-semibold text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
        <span className="flex items-center gap-1.5">
          <VideoIcon className="w-3.5 h-3.5 text-slate-400" />
          {videoCount} {videoCount === 1 ? 'Video' : 'Videos'}
        </span>
        <span>
          {status === 'completed' ? (
            <span className="text-emerald-600 font-bold flex items-center gap-1">
              <Check className="w-3 h-3 stroke-[3]" /> Completed
            </span>
          ) : (
            `${completedVideoCount}/${videoCount} done`
          )}
        </span>
      </div>

      {/* Main Big Duolingo CTA Button */}
      <button
        type="button"
        disabled={status === 'locked'}
        onClick={() => {
          onClose();
          onOpenModal(node);
        }}
        className={`w-full mt-3 py-3 px-4 rounded-2xl font-black text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 transition-transform active:translate-y-1 active:border-b-0 ${btn.btnClass}`}
      >
        {btn.icon}
        <span>{btn.text}</span>
      </button>
    </div>
  );
};
