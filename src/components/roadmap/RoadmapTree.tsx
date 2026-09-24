import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Roadmap, RoadmapNode as RoadmapNodeType } from '../../types';
import { RoadmapNode } from './RoadmapNode';
import { UnitBanner } from './UnitBanner';
import { PathDecorations } from './PathDecorations';
import { NodeDetailModal } from './NodeDetailModal';
import { NodeFormModal } from './NodeFormModal';
import { DeleteNodeModal } from './DeleteNodeModal';
import { ResetProgressModal } from './ResetProgressModal';
import { ProgressBar } from '../common/ProgressBar';
import { useLearning } from '../../context/LearningContext';
import {
  Sparkles,
  CheckCircle2,
  CircleDot,
  Lock,
  Edit2,
  Plus,
  RotateCcw,
  Flame,
  Trophy,
  Compass,
  Clock,
  Video as VideoIcon,
  ChevronDown,
  BookOpen,
  Award
} from 'lucide-react';

interface RoadmapTreeProps {
  roadmap: Roadmap;
  allRoadmaps?: Roadmap[];
  onSelectRoadmap?: (id: string) => void;
}

const UNIT_SIZE = 5; // Group 5 lessons per Duolingo unit

export const RoadmapTree: React.FC<RoadmapTreeProps> = ({
  roadmap,
  allRoadmaps,
  onSelectRoadmap
}) => {
  const navigate = useNavigate();
  const {
    updateNodeInRoadmap,
    deleteNodeFromRoadmap,
    getRoadmapProgress,
    getNodeStatus,
    resetRoadmapProgress
  } = useLearning();

  const [selectedNode, setSelectedNode] = useState<RoadmapNodeType | null>(null);
  const [editingNode, setEditingNode] = useState<RoadmapNodeType | null>(null);
  const [deletingNode, setDeletingNode] = useState<RoadmapNodeType | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [showScrollFab, setShowScrollFab] = useState<boolean>(true);

  // Sort nodes stably by order property or original array position
  const sortedNodes = useMemo(() => {
    return [...roadmap.nodes].sort((a, b) => {
      const orderA = a.order ?? 0;
      const orderB = b.order ?? 0;
      return orderA - orderB;
    });
  }, [roadmap.nodes]);

  const { percent: progressPercent, completedCount, totalCount } = getRoadmapProgress(roadmap);

  const inProgressCount = sortedNodes.filter(n => getNodeStatus(n, roadmap) === 'in_progress').length;
  const lockedCount = sortedNodes.filter(n => getNodeStatus(n, roadmap) === 'locked').length;

  // Identify the target active node (first in_progress, else first available)
  const activeNodeId = useMemo(() => {
    const inProg = sortedNodes.find(n => getNodeStatus(n, roadmap) === 'in_progress');
    if (inProg) return inProg.id;
    const avail = sortedNodes.find(n => getNodeStatus(n, roadmap) === 'available');
    return avail ? avail.id : sortedNodes[0]?.id;
  }, [sortedNodes, roadmap, getNodeStatus]);

  // Scroll to active node
  const scrollToCurrentNode = (smooth = true) => {
    const el = document.getElementById('active-learning-node');
    if (el) {
      el.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
        block: 'center'
      });
    }
  };

  // Auto-scroll on initial load or roadmap switch
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToCurrentNode(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [roadmap.id]);

  // Slice nodes into Units
  const units = useMemo(() => {
    const chunks: RoadmapNodeType[][] = [];
    for (let i = 0; i < sortedNodes.length; i += UNIT_SIZE) {
      chunks.push(sortedNodes.slice(i, i + UNIT_SIZE));
    }
    return chunks;
  }, [sortedNodes]);

  // Total stats for right sidebar
  const totalMinutes = useMemo(() => {
    return sortedNodes.reduce((acc, n) => acc + (n.estimatedMinutes || 15), 0);
  }, [sortedNodes]);

  const totalVideos = useMemo(() => {
    return sortedNodes.reduce((acc, n) => {
      const attached = n.videos?.length || 0;
      const single = n.videoId && !n.videos?.some(v => v.id === n.videoId) ? 1 : 0;
      return acc + attached + single;
    }, 0);
  }, [sortedNodes]);

  return (
    <div className="w-full max-w-6xl mx-auto pb-24">
      {/* Sticky Top Header Bar */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 shadow-xs -mx-4 sm:-mx-6 mb-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* Left: Roadmap Switcher & Title */}
          <div className="flex items-center gap-3 min-w-0">
            {allRoadmaps && onSelectRoadmap && allRoadmaps.length > 1 ? (
              <div className="relative">
                <select
                  value={roadmap.id}
                  onChange={(e) => onSelectRoadmap(e.target.value)}
                  aria-label="Select Learning Roadmap"
                  className="appearance-none text-xs sm:text-sm font-extrabold text-slate-800 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-xl pl-3 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer max-w-[180px] sm:max-w-xs truncate"
                >
                  {allRoadmaps.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {rm.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            ) : (
              <h1 className="text-base sm:text-lg font-black text-slate-900 truncate">
                {roadmap.title}
              </h1>
            )}

            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <Sparkles className="w-3 h-3" />
              {roadmap.category}
            </span>
          </div>

          {/* Right: Gamified Stats Pill & Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Gamified Streak / Progress Pill */}
            <div className="flex items-center gap-2 bg-slate-100 rounded-full px-3 py-1.5 border border-slate-200/70">
              <div className="flex items-center gap-1 text-xs font-black text-amber-600">
                <Flame className="w-4 h-4 fill-amber-500 stroke-none" />
                <span>{completedCount}</span>
              </div>
              <div className="h-3 w-px bg-slate-300" />
              <div className="flex items-center gap-1 text-xs font-black text-emerald-600">
                <Trophy className="w-3.5 h-3.5" />
                <span>{progressPercent}%</span>
              </div>
            </div>

            {/* Action Buttons */}
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-colors flex items-center gap-1.5"
              title="Reset progress for this roadmap"
              aria-label="Reset Progress"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/create-map?id=${roadmap.id}`)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1.5"
              aria-label="Edit Roadmap"
            >
              <Edit2 className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">Edit Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Path (Left) + Desktop Sidebar (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* The Duolingo Learning Path (Left Column) */}
        <div className="lg:col-span-8 flex flex-col items-center w-full">
          {sortedNodes.length > 0 ? (
            <div className="w-full flex flex-col items-center">
              {units.map((unitNodes, unitIdx) => {
                const unitCompleted = unitNodes.filter(n => getNodeStatus(n, roadmap) === 'completed').length;
                const unitTitle = `Unit ${unitIdx + 1} Mastery`;
                const unitDesc = unitNodes[0]?.description || `Master foundational lessons in ${roadmap.title}`;

                return (
                  <div key={unitIdx} className="w-full flex flex-col items-center">
                    {/* Unit Section Header Banner */}
                    <UnitBanner
                      unitIndex={unitIdx}
                      title={unitTitle}
                      description={unitDesc}
                      completedCount={unitCompleted}
                      totalCount={unitNodes.length}
                    />

                    {/* Nodes within this unit */}
                    <div className="w-full flex flex-col items-center my-3">
                      {unitNodes.map((node, nodeIdxWithinUnit) => {
                        const globalIndex = unitIdx * UNIT_SIZE + nodeIdxWithinUnit;
                        const isLastInRoadmap = globalIndex === sortedNodes.length - 1;
                        const isFirstCurrent = node.id === activeNodeId;

                        return (
                          <RoadmapNode
                            key={node.id}
                            node={node}
                            roadmap={roadmap}
                            index={globalIndex}
                            isLast={isLastInRoadmap}
                            isFirstCurrent={isFirstCurrent}
                            onClick={(n) => setSelectedNode(n)}
                          />
                        );
                      })}
                    </div>

                    {/* Fun collectible / milestone decoration between units */}
                    {unitIdx < units.length - 1 && (
                      <PathDecorations
                        type={unitIdx % 2 === 0 ? 'chest' : 'trophy'}
                        side={unitIdx % 2 === 0 ? 'right' : 'left'}
                        label={unitCompleted === unitNodes.length ? 'Unlocked!' : 'Bonus Reward'}
                        completed={unitCompleted === unitNodes.length}
                      />
                    )}
                  </div>
                );
              })}

              {/* End of Path Trophy Celebration */}
              <div className="mt-12 flex flex-col items-center text-center">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center border-b-8 shadow-xl transition-all ${
                  progressPercent === 100
                    ? 'bg-amber-400 border-amber-600 text-amber-950 animate-bounce'
                    : 'bg-slate-200 border-slate-300 text-slate-400'
                }`}>
                  <Trophy className="w-12 h-12 drop-shadow-md" />
                </div>

                <div className="mt-4 max-w-sm px-4">
                  <h3 className="text-base font-extrabold text-slate-900">
                    {progressPercent === 100 ? '🎉 Roadmap Completed!' : 'Mastery Goal'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {progressPercent === 100
                      ? `Phenomenal work! You have finished all ${totalCount} topics in ${roadmap.title}.`
                      : `Complete all units to earn the ${roadmap.title} completion badge.`}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-16 px-6 bg-white rounded-3xl border-2 border-dashed border-slate-200 max-w-md mx-auto my-8">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-base font-black text-slate-900">No lessons here yet</h3>
              <p className="text-xs text-slate-500 mt-1.5 mb-5 leading-relaxed">
                Start crafting your custom curriculum or generate lessons with AI.
              </p>
              <button
                type="button"
                onClick={() => navigate(`/create-map?id=${roadmap.id}`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Open Map Editor</span>
              </button>
            </div>
          )}
        </div>

        {/* Desktop Companion Sidebar (Right Column - Hidden on mobile/tablet) */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-20 space-y-5">
          {/* Roadmap Info Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-subtle">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                {roadmap.category}
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 leading-tight">
              {roadmap.title}
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {roadmap.description}
            </p>

            {/* Total Completion Progress */}
            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Course Progress</span>
                <span className="font-mono text-emerald-600 text-sm">{progressPercent}%</span>
              </div>
              <ProgressBar progress={progressPercent} size="md" variant="emerald" />
              <div className="text-[11px] font-medium text-slate-500 text-right">
                {completedCount} of {totalCount} lessons completed
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 text-center">
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <div className="flex items-center justify-center gap-1.5 text-slate-700 font-bold text-sm">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>{Math.round(totalMinutes / 60)}h {totalMinutes % 60}m</span>
                </div>
                <div className="text-[10px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wide">
                  Est. Duration
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <div className="flex items-center justify-center gap-1.5 text-slate-700 font-bold text-sm">
                  <VideoIcon className="w-4 h-4 text-slate-400" />
                  <span>{totalVideos}</span>
                </div>
                <div className="text-[10px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wide">
                  Total Videos
                </div>
              </div>
            </div>
          </div>

          {/* Unit Progress Breakdown Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-subtle">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
              Unit Breakdown
            </h3>
            <div className="space-y-3">
              {units.map((uNodes, i) => {
                const uDone = uNodes.filter(n => getNodeStatus(n, roadmap) === 'completed').length;
                const isComplete = uDone === uNodes.length;
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-extrabold text-[11px] ${
                        isComplete ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {isComplete ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
                      </div>
                      <span className="font-bold text-slate-700">Unit {i + 1}</span>
                    </div>
                    <span className="font-semibold text-slate-500">
                      {uDone}/{uNodes.length} done
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Duolingo-style Motivational Daily Tip */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50/50 rounded-3xl border border-emerald-100 p-5">
            <div className="flex items-center gap-2 text-emerald-800 font-black text-xs">
              <Award className="w-4 h-4" />
              <span>DELIBERATE PRACTICE</span>
            </div>
            <p className="text-xs text-emerald-900 mt-1.5 leading-relaxed font-medium">
              15 minutes every day beats 3 hours once a week. Keep your momentum going and conquer one node at a time!
            </p>
          </div>
        </aside>
      </div>

      {/* Floating Action Button: Jump to Current Active Lesson */}
      {sortedNodes.length > 0 && (
        <button
          type="button"
          onClick={() => scrollToCurrentNode(true)}
          className="fixed bottom-6 right-6 z-30 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-3 rounded-full shadow-elevated border-2 border-white transition-all transform hover:scale-105 active:scale-95 font-black text-xs tracking-wider uppercase focus:outline-none focus:ring-4 focus:ring-emerald-400/40"
          aria-label="Jump to Current Lesson"
        >
          <Compass className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
          <span>Current Lesson</span>
        </button>
      )}

      {/* Node Detail Modal */}
      <NodeDetailModal
        node={selectedNode}
        roadmap={roadmap}
        isOpen={selectedNode !== null}
        onClose={() => setSelectedNode(null)}
        onEditNode={(n) => setEditingNode(n)}
        onDeleteNode={(n) => setDeletingNode(n)}
      />

      {/* Edit Node Modal */}
      <NodeFormModal
        isOpen={editingNode !== null}
        onClose={() => setEditingNode(null)}
        existingNode={editingNode}
        availablePrerequisites={roadmap.nodes}
        onSubmit={(data) => {
          if (editingNode) {
            updateNodeInRoadmap(roadmap.id, editingNode.id, data);
            setSelectedNode(null);
          }
        }}
      />

      {/* Delete Node Modal */}
      <DeleteNodeModal
        isOpen={deletingNode !== null}
        onClose={() => setDeletingNode(null)}
        node={deletingNode}
        onConfirm={() => {
          if (deletingNode) {
            deleteNodeFromRoadmap(roadmap.id, deletingNode.id);
            setSelectedNode(null);
          }
        }}
      />

      {/* Reset Progress Modal */}
      <ResetProgressModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        roadmap={roadmap}
        onConfirm={() => {
          resetRoadmapProgress(roadmap.id);
        }}
      />
    </div>
  );
};
