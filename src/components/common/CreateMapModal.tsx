import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from './Modal';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

export const CreateMapModal: React.FC = () => {
  const navigate = useNavigate();
  const { isCreateModalOpen, closeCreateModal, createRoadmap } = useLearning();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;

    const defaultDesc =
      description.trim() ||
      `Master ${subject.trim()} with a structured, prerequisite-based skill tree.`;

    const newMap = createRoadmap(subject.trim(), defaultDesc);
    closeCreateModal();
    setSubject('');
    setDescription('');
    navigate(`/create-map?id=${newMap.id}`);
  };

  const handleClose = () => {
    setSubject('');
    setDescription('');
    closeCreateModal();
  };

  return (
    <Modal
      isOpen={isCreateModalOpen}
      onClose={handleClose}
      title="Create Your Learning Map"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg w-fit border border-emerald-200/60">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Structured Curriculum Architect</span>
          </div>

          <label
            htmlFor="create-subject-input"
            className="block text-sm font-bold text-slate-900 mb-1.5"
          >
            What do you want to learn?
          </label>
          <input
            id="create-subject-input"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Enter a subject, e.g. Control Systems, Machine Learning..."
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-slate-50 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400 font-medium"
            autoFocus
          />
        </div>

        <div>
          <label
            htmlFor="create-description-input"
            className="block text-xs font-bold text-slate-700 uppercase mb-1"
          >
            Description (Optional)
          </label>
          <textarea
            id="create-description-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Briefly describe what you'll master in this roadmap..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        {/* Example quick topic suggestion tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-slate-400 font-medium">Suggestions:</span>
          {['Control Systems', 'Quantum Mechanics', 'Distributed Systems', 'Digital Signal Processing'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSubject(tag)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200/70 transition-colors font-medium"
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!subject.trim()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs font-semibold shadow-sm transition-all"
          >
            <span>Open Map Editor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </Modal>
  );
};
