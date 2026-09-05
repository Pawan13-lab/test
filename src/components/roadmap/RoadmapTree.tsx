import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Roadmap, RoadmapNode as RoadmapNodeType } from '../../types';
import { RoadmapNode } from './RoadmapNode';
import { NodeDetailModal } from './NodeDetailModal';
import { NodeFormModal } from './NodeFormModal';
import { DeleteNodeModal } from './DeleteNodeModal';
import { ResetProgressModal } from './ResetProgressModal';
import { ProgressBar } from '../common/ProgressBar';
import {
  Sparkles,
  CheckCircle2,
  CircleDot,
  Lock,
  Edit2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

interface RoadmapTreeProps {
  roadmap: Roadmap;
  allRoadmaps?: Roadmap[];
  onSelectRoadmap?: (id: string) => void;
}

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

  const { percent: progressPercent, completedCount, totalCount } = getRoadmapProgress(roadmap);

  const inProgressCount = roadmap.nodes.filter(n => getNodeStatus(n, roadmap) === 'in_progress').length;
  const lockedCount = roadmap.nodes.filter(n => getNodeStatus(n, roadmap) === 'locked').length;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      {/* Skill Tree Header / Roadmap Switcher */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-subtle">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Structured Learning Roadmap
              </span>
              <span className="text-xs text-slate-400 font-medium">•</span>
              <span className="text-xs text-slate-500 font-medium">{roadmap.category}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {roadmap.title}
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
              {roadmap.description}
            </p>
          </div>

          {/* Controls: Switcher, Edit Map & Reset Progress */}
          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            {allRoadmaps && onSelectRoadmap && (
              <div>
                <select
                  value={roadmap.id}
                  onChange={(e) => onSelectRoadmap(e.target.value)}
                  aria-label="Select Roadmap"
                  className="text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
                >
                  {allRoadmaps.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {rm.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-700 bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-colors"
                title="Reset progress for this roadmap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Progress</span>
              </button>

              <button
                type="button"
                onClick={() => navigate(`/create-map?id=${roadmap.id}`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Overall Completion Bar as required in Section 4 & 11 */}
        <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>
              {completedCount} of {totalCount} topics completed
            </span>
            <span className="font-mono text-emerald-700 text-sm">{progressPercent}% Complete</span>
          </div>
          <ProgressBar progress={progressPercent} size="md" variant="emerald" />
        </div>

        {/* Milestone Statistics Bar */}
        <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-100 text-center">
          <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-2.5">
            <div className="flex items-center justify-center gap-1 text-emerald-700 font-bold text-base sm:text-lg">
              <CheckCircle2 className="w-4 h-4" />
              <span>{completedCount}</span>
            </div>
            <div className="text-[11px] font-medium text-emerald-800 mt-0.5">Completed</div>
          </div>

          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-2.5">
            <div className="flex items-center justify-center gap-1 text-indigo-700 font-bold text-base sm:text-lg">
              <CircleDot className="w-4 h-4" />
              <span>{inProgressCount}</span>
            </div>
            <div className="text-[11px] font-medium text-indigo-800 mt-0.5">In Progress</div>
          </div>

          <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-2.5">
            <div className="flex items-center justify-center gap-1 text-slate-600 font-bold text-base sm:text-lg">
              <Lock className="w-3.5 h-3.5" />
              <span>{lockedCount}</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-0.5">Locked / Upcoming</div>
          </div>
        </div>
      </div>

      {/* Visual Skill Tree Root Badge */}
      <div className="flex flex-col items-center">
        <div className="px-4 py-1.5 rounded-full bg-slate-900 text-white font-mono text-xs font-semibold tracking-wider uppercase shadow-sm">
          {roadmap.title} Path
        </div>
        <div className="w-0.5 h-6 bg-slate-300 mt-2" />
        <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-slate-400 rotate-45 -mt-2" />
      </div>

      {/* Nodes List */}
      {roadmap.nodes.length > 0 ? (
        <div className="space-y-0 flex flex-col items-center w-full">
          {roadmap.nodes.map((node, index) => (
            <RoadmapNode
              key={node.id}
              node={node}
              roadmap={roadmap}
              index={index}
              isLast={index === roadmap.nodes.length - 1}
              onClick={(n) => setSelectedNode(n)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-300 p-8 space-y-3">
          <p className="text-sm font-bold text-slate-800">No learning nodes in this roadmap yet.</p>
          <button
            type="button"
            onClick={() => navigate(`/create-map?id=${roadmap.id}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Open Map Editor to Add Nodes</span>
          </button>
        </div>
      )}

      {/* Milestone Completion Finisher */}
      {roadmap.nodes.length > 0 && (
        <div className="flex flex-col items-center pt-2">
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-center max-w-sm">
            <div className="text-xs font-bold text-emerald-900">
              {progressPercent === 100 ? 'Roadmap Completed! 🎓' : 'Mastery Objective'}
            </div>
            <div className="text-xs text-emerald-700 mt-0.5">
              {progressPercent === 100
                ? `You have mastered all ${totalCount} topics in ${roadmap.title}. Outstanding deliberate practice!`
                : `Complete each milestone sequentially to master ${roadmap.title} with solid retention.`}
            </div>
          </div>
        </div>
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
