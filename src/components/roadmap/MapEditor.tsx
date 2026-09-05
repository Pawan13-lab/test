import React, { useState } from 'react';
import {
  Plus,
  Play,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Clock,
  BookOpen,
  Video as VideoIcon,
  Check,
  Save,
  Layers,
  Sparkles,
  GripVertical,
  ExternalLink,
  Eye,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Roadmap, RoadmapNode, YouTubeVideoResult } from '../../types';
import { NodeFormModal } from './NodeFormModal';
import { NodeVideoSearchModal } from './NodeVideoSearchModal';
import { DeleteNodeModal } from './DeleteNodeModal';
import { useLearning } from '../../context/LearningContext';
import { useNavigate } from 'react-router-dom';

interface MapEditorProps {
  roadmap: Roadmap;
  onViewLearnerMode?: () => void;
}

export const MapEditor: React.FC<MapEditorProps> = ({
  roadmap,
  onViewLearnerMode
}) => {
  const navigate = useNavigate();
  const {
    updateRoadmap,
    addNodeToRoadmap,
    updateNodeInRoadmap,
    deleteNodeFromRoadmap,
    reorderNodes,
    addVideoToNode,
    removeVideoFromNode
  } = useLearning();

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<RoadmapNode | null>(null);
  const [deletingNode, setDeletingNode] = useState<RoadmapNode | null>(null);
  const [videoSearchNode, setVideoSearchNode] = useState<RoadmapNode | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Drag and drop state
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  // Header edit state
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [editTitle, setEditTitle] = useState(roadmap.title);
  const [editDescription, setEditDescription] = useState(roadmap.description);

  const totalMinutes = roadmap.nodes.reduce((sum, n) => sum + (n.estimatedMinutes || 0), 0);

  const handleSaveHeader = (e: React.FormEvent) => {
    e.preventDefault();
    if (editTitle.trim()) {
      updateRoadmap(roadmap.id, {
        title: editTitle.trim(),
        description: editDescription.trim()
      });
      setIsEditingHeader(false);
    }
  };

  const handleMoveNode = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= roadmap.nodes.length) return;

    const nodeIds = roadmap.nodes.map((n) => n.id);
    const [moved] = nodeIds.splice(index, 1);
    nodeIds.splice(newIndex, 0, moved);
    reorderNodes(roadmap.id, nodeIds);
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedNodeId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedNodeId || draggedNodeId === targetId) return;

    const nodeIds = roadmap.nodes.map((n) => n.id);
    const fromIndex = nodeIds.indexOf(draggedNodeId);
    const toIndex = nodeIds.indexOf(targetId);

    if (fromIndex !== -1 && toIndex !== -1) {
      nodeIds.splice(fromIndex, 1);
      nodeIds.splice(toIndex, 0, draggedNodeId);
      reorderNodes(roadmap.id, nodeIds);
    }
    setDraggedNodeId(null);
  };

  const handleSaveMap = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'Advanced':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Intermediate':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* Editor Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>Interactive Map Architect</span>
          </div>

          <div className="flex items-center gap-2">
            {onViewLearnerMode && (
              <button
                type="button"
                onClick={onViewLearnerMode}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                title="View how this map appears to learners"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>Learner View</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSaveMap}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm ${
                saveSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              {saveSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Map Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Map</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Title & Description display or inline form */}
        {isEditingHeader ? (
          <form onSubmit={handleSaveHeader} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Roadmap Title
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Description
              </label>
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setIsEditingHeader(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white"
              >
                Update Details
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {roadmap.title}
                </h1>
                <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                  {roadmap.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditTitle(roadmap.title);
                  setEditDescription(roadmap.description);
                  setIsEditingHeader(true);
                }}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors shrink-0"
                title="Edit title & description"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Metrics Bar */}
            <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-slate-100 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                <strong>{roadmap.nodes.length}</strong> modules
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                ~<strong>{totalMinutes}</strong> total minutes
              </span>
              <span>•</span>
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                Auto-saves to Local Storage
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Editor Actions Toolbar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Learning Sequence</h2>
          <p className="text-xs text-slate-500">
            Define prerequisites and attach educational lectures to each milestone.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" />
          <span>Add Node</span>
        </button>
      </div>

      {/* Nodes Graph / Flow View */}
      {roadmap.nodes.length > 0 ? (
        <div className="space-y-0">
          {roadmap.nodes.map((node, index) => {
            const isLast = index === roadmap.nodes.length - 1;
            const prereqNames = (node.prerequisites || [])
              .map((pId) => roadmap.nodes.find((n) => n.id === pId)?.title)
              .filter(Boolean);

            const attachedVideos = node.videos || [];

            return (
              <div
                key={node.id}
                draggable
                onDragStart={(e) => handleDragStart(e, node.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, node.id)}
                className="relative flex flex-col items-center group/node"
              >
                {/* Node Editor Card */}
                <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-subtle hover:border-slate-300 hover:shadow-card transition-all p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Drag handle */}
                      <div
                        className="cursor-grab active:cursor-grabbing p-1.5 text-slate-300 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                        title="Drag to reorder"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>

                      {/* Step index */}
                      <span className="font-mono text-xs font-bold text-slate-400">
                        0{index + 1}
                      </span>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getDifficultyColor(
                              node.difficulty
                            )}`}
                          >
                            {node.difficulty || 'Beginner'}
                          </span>

                          <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {node.estimatedMinutes} mins
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900">
                          {node.title}
                        </h3>
                      </div>
                    </div>

                    {/* Node Controls: Move Up, Move Down, Edit, Delete */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveNode(index, 'up')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={isLast}
                        onClick={() => handleMoveNode(index, 'down')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingNode(node)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                        title="Edit Node Details"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingNode(node)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Node"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Description */}
                  {(node.description || node.subtitle) && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-9">
                      {node.description || node.subtitle}
                    </p>
                  )}

                  {/* Prerequisites Tag */}
                  {prereqNames.length > 0 && (
                    <div className="pl-9 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Requires:</span>
                      {prereqNames.map((pName, i) => (
                        <span
                          key={i}
                          className="bg-slate-100 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700 border border-slate-200/80"
                        >
                          {pName}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Attached Videos Section */}
                  <div className="pl-9 pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <VideoIcon className="w-3.5 h-3.5 text-emerald-600" />
                        Attached Lessons ({attachedVideos.length})
                      </span>

                      <button
                        type="button"
                        onClick={() => setVideoSearchNode(node)}
                        className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Video</span>
                      </button>
                    </div>

                    {attachedVideos.length > 0 ? (
                      <div className="space-y-1.5">
                        {attachedVideos.map((vid) => (
                          <div
                            key={vid.id}
                            className="flex items-center justify-between gap-3 p-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={vid.thumbnail}
                                alt={vid.title}
                                className="w-12 h-8 rounded object-cover shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-800 truncate">
                                  {vid.title}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {vid.channel} • {vid.duration}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => navigate(`/video/${vid.id}`)}
                                className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                                title="Watch video"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                              </button>

                              <button
                                type="button"
                                onClick={() => removeVideoFromNode(roadmap.id, node.id, vid.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                                title="Remove video from node"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">
                        No videos attached yet. Click &ldquo;Add Video&rdquo; to search YouTube lectures.
                      </p>
                    )}
                  </div>
                </div>

                {/* Arrow to Next Node */}
                {!isLast && (
                  <div className="flex flex-col items-center my-3 pointer-events-none">
                    <div className="w-0.5 h-8 bg-slate-300" />
                    <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-slate-400 rotate-45 -mt-2" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty Roadmap State */
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8 space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Your map is empty</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Start structuring your curriculum by adding foundational principles and milestones.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Learning Node</span>
          </button>
        </div>
      )}

      {/* Add Node Modal */}
      <NodeFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        availablePrerequisites={roadmap.nodes}
        onSubmit={(data) => {
          addNodeToRoadmap(roadmap.id, data);
        }}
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
          }
        }}
      />

      {/* Delete Node Confirmation */}
      <DeleteNodeModal
        isOpen={deletingNode !== null}
        onClose={() => setDeletingNode(null)}
        node={deletingNode}
        onConfirm={() => {
          if (deletingNode) {
            deleteNodeFromRoadmap(roadmap.id, deletingNode.id);
          }
        }}
      />

      {/* YouTube Video Search & Attach Modal */}
      <NodeVideoSearchModal
        isOpen={videoSearchNode !== null}
        onClose={() => setVideoSearchNode(null)}
        node={videoSearchNode}
        onAddVideo={(video) => {
          if (videoSearchNode) {
            addVideoToNode(roadmap.id, videoSearchNode.id, video);
          }
        }}
      />
    </div>
  );
};
