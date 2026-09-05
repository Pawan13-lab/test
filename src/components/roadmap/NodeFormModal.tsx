import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { NodeDifficulty, RoadmapNode } from '../../types';
import { Layers, Clock, AlertCircle } from 'lucide-react';

interface NodeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    difficulty: NodeDifficulty;
    estimatedMinutes: number;
    prerequisites: string[];
  }) => void;
  existingNode?: RoadmapNode | null;
  availablePrerequisites: RoadmapNode[]; // all other nodes in the roadmap
}

export const NodeFormModal: React.FC<NodeFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  existingNode,
  availablePrerequisites
}) => {
  const isEditing = Boolean(existingNode);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<NodeDifficulty>('Beginner');
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [selectedPrereqs, setSelectedPrereqs] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (existingNode) {
        setTitle(existingNode.title || '');
        setDescription(existingNode.description || existingNode.subtitle || '');
        setDifficulty(existingNode.difficulty || 'Beginner');
        setEstimatedMinutes(existingNode.estimatedMinutes || 45);
        setSelectedPrereqs(existingNode.prerequisites || []);
      } else {
        setTitle('');
        setDescription('');
        setDifficulty('Beginner');
        setEstimatedMinutes(45);
        // Default prerequisite to the latest node if available
        const lastNode = availablePrerequisites[availablePrerequisites.length - 1];
        setSelectedPrereqs(lastNode ? [lastNode.id] : []);
      }
      setError('');
    }
  }, [isOpen, existingNode, availablePrerequisites]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title for the learning node.');
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      difficulty,
      estimatedMinutes: Number(estimatedMinutes) || 30,
      prerequisites: selectedPrereqs
    });

    onClose();
  };

  const togglePrereq = (nodeId: string) => {
    setSelectedPrereqs((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]
    );
  };

  // Filter out the node being edited so it cannot depend on itself
  const candidatePrereqs = availablePrerequisites.filter(
    (n) => !existingNode || n.id !== existingNode.id
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Node: ${existingNode?.title}` : 'Add Learning Node'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
            Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Laplace Transform"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold text-slate-900"
            autoFocus
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Understand the core principles, mathematical formulation, and applications..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800"
          />
        </div>

        {/* Difficulty & Estimated Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as NodeDifficulty)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white font-medium text-slate-800 cursor-pointer"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Estimated Time (mins)
            </label>
            <input
              type="number"
              min={5}
              max={600}
              step={5}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium text-slate-800"
            />
          </div>
        </div>

        {/* Prerequisites Selector */}
        {candidatePrereqs.length > 0 && (
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              Prerequisites (Must complete first)
            </label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
              {candidatePrereqs.map((prereq) => {
                const checked = selectedPrereqs.includes(prereq.id);
                return (
                  <label
                    key={prereq.id}
                    className={`flex items-center gap-2.5 p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold'
                        : 'hover:bg-white text-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePrereq(prereq.id)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <span className="truncate">{prereq.title}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Leave unchecked if this is an introductory foundational node.
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
          >
            {isEditing ? 'Save Changes' : 'Add Node'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
