import React, { useState, useRef } from 'react';
import { RoadmapNode, Roadmap, NodeStatus } from '../../types';
import { useLearning } from '../../context/LearningContext';
import { ProgressRing } from './ProgressRing';
import { NodePopover } from './NodePopover';
import { Check, Lock, Play, Star, Sparkles } from 'lucide-react';

interface PathNodeProps {
  node: RoadmapNode;
  roadmap: Roadmap;
  index: number;
  isFirstCurrent?: boolean;
  onOpenModal: (node: RoadmapNode) => void;
}

export const PathNode: React.FC<PathNodeProps> = ({
  node,
  roadmap,
  index,
  isFirstCurrent = false,
  onOpenModal
}) => {
  const { getNodeStatus, getNodeProgress } = useLearning();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [showLockedShake, setShowLockedShake] = useState(false);
  const [showLockedToast, setShowLockedToast] = useState(false);

  const status: NodeStatus = getNodeStatus(node, roadmap);
  const progressPercent = getNodeProgress(node);

  const isCompleted = status === 'completed';
  const isInProgress = status === 'in_progress';
  const isAvailable = status === 'available';
  const isLocked = status === 'locked';

  const handleClick = () => {
    if (isLocked) {
      setShowLockedShake(true);
      setShowLockedToast(true);
      setTimeout(() => setShowLockedShake(false), 400);
      setTimeout(() => setShowLockedToast(false), 2200);
      return;
    }
    setIsPopoverOpen((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  // Node visual themes based on status
  const getNodeStyles = () => {
    if (isCompleted) {
      return {
        outerRing: 'ring-4 ring-amber-300/40',
        bg: 'bg-amber-400 hover:bg-amber-300 text-amber-950',
        border: 'border-b-[6px] border-amber-600',
        icon: <Check className="w-8 h-8 stroke-[3.5] text-amber-950 drop-shadow-xs" />
      };
    }
    if (isInProgress) {
      return {
        outerRing: 'ring-4 ring-emerald-400/40',
        bg: 'bg-emerald-500 hover:bg-emerald-400 text-white',
        border: 'border-b-[6px] border-emerald-700',
        icon: <Play className="w-8 h-8 fill-white stroke-none translate-x-0.5 drop-shadow-xs" />
      };
    }
    if (isAvailable) {
      return {
        outerRing: 'ring-4 ring-sky-300/40',
        bg: 'bg-sky-500 hover:bg-sky-400 text-white',
        border: 'border-b-[6px] border-sky-700',
        icon: <Play className="w-8 h-8 fill-white stroke-none translate-x-0.5 drop-shadow-xs" />
      };
    }
    // locked
    return {
      outerRing: '',
      bg: 'bg-slate-200 text-slate-400',
      border: 'border-b-[6px] border-slate-300',
      icon: <Lock className="w-7 h-7 stroke-[2.5] text-slate-400" />
    };
  };

  const styles = getNodeStyles();

  return (
    <div
      className="relative flex flex-col items-center select-none"
      id={isFirstCurrent ? 'active-learning-node' : undefined}
    >
      {/* Speech bubble badge for active/in-progress node */}
      {isInProgress && (
        <div
          className="absolute -top-11 z-20 animate-floatIn pointer-events-none"
          aria-hidden="true"
        >
          <div className="relative bg-white text-emerald-700 font-extrabold text-[11px] px-3 py-1 rounded-xl shadow-card border border-emerald-200 uppercase tracking-wider flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
            <span>{progressPercent > 0 ? 'CONTINUE' : 'START'}</span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-white" />
          </div>
        </div>
      )}

      {/* Locked message tooltip on click */}
      {showLockedToast && (
        <div className="absolute -top-11 z-30 animate-popIn pointer-events-none">
          <div className="relative bg-slate-900 text-white font-bold text-[11px] px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap">
            🔒 Complete previous lessons first!
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-900" />
          </div>
        </div>
      )}

      {/* Popover dialog */}
      <NodePopover
        node={node}
        roadmap={roadmap}
        status={status}
        progressPercent={progressPercent}
        isOpen={isPopoverOpen}
        onClose={() => setIsPopoverOpen(false)}
        onOpenModal={onOpenModal}
      />

      {/* Main Round Node Button Container */}
      <div
        className={`relative w-20 h-20 sm:w-22 sm:h-22 flex items-center justify-center ${
          isInProgress ? 'animate-nodeBounce' : ''
        } ${showLockedShake ? 'animate-shake' : ''}`}
      >
        {/* SVG Progress Ring (around in_progress nodes) */}
        {isInProgress && (
          <ProgressRing
            progress={progressPercent}
            size={90}
            strokeWidth={5}
            color="#22c55e"
            trackColor="#cbd5e1"
            className="sm:w-[94px] sm:h-[94px] -m-[5px] sm:-m-[7px]"
          />
        )}

        {/* 3D Round Pushable Button */}
        <button
          type="button"
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          aria-label={`Lesson ${index + 1}: ${node.title}, Status: ${status}`}
          aria-haspopup="dialog"
          aria-expanded={isPopoverOpen}
          disabled={isLocked}
          className={`path-btn w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center cursor-pointer transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/30 active:translate-y-1 shadow-md ${
            styles.bg
          } ${styles.border} ${styles.outerRing}`}
        >
          {styles.icon}
        </button>

        {/* Completed star sparkle badge */}
        {isCompleted && (
          <div
            className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 border-2 border-white shadow-xs flex items-center justify-center text-amber-900 pointer-events-none"
            aria-hidden="true"
          >
            <Sparkles className="w-3.5 h-3.5 fill-amber-900 stroke-none" />
          </div>
        )}
      </div>

      {/* Node Title underneath */}
      <div className="mt-2.5 max-w-[150px] sm:max-w-[180px] text-center">
        <p
          className={`text-xs sm:text-sm font-bold tracking-tight line-clamp-2 leading-tight transition-colors ${
            isLocked ? 'text-slate-400' : 'text-slate-800'
          }`}
        >
          {node.title}
        </p>
        {isCompleted && (
          <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block mt-0.5">
            Completed
          </span>
        )}
      </div>
    </div>
  );
};
