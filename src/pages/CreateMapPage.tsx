import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, BookOpen, Layers, ArrowLeft, Bot, Hammer, Loader2, X, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { MapEditor } from '../components/roadmap/MapEditor';
import { generateRoadmap } from '../services/aiService';
import { AIRoadmapPreview, AIRoadmapNodePreview, RoadmapNode } from '../types';

type CreateMode = 'manual' | 'ai';
type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

const CATEGORIES = [
  'Engineering & Physics',
  'Mathematics',
  'Computer Science',
  'Machine Learning & AI',
  'Electronics & Circuits',
  'General Science',
];

const NODE_COUNTS = [5, 8, 12] as const;

export const CreateMapPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { roadmaps, createRoadmap, updateRoadmap } = useLearning();

  const roadmapIdParam = searchParams.get('id');
  const subjectParam = searchParams.get('subject') || '';

  // Shared form fields
  const [subject, setSubject] = useState(subjectParam);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Engineering & Physics');
  const [createMode, setCreateMode] = useState<CreateMode>('manual');

  // AI-specific form fields
  const [aiGoal, setAiGoal] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Beginner');
  const [nodeCount, setNodeCount] = useState<5 | 8 | 12>(8);

  // AI generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [aiPreview, setAiPreview] = useState<AIRoadmapPreview | null>(null);

  const activeRoadmap = roadmapIdParam ? roadmaps.find((r) => r.id === roadmapIdParam) : null;

  useEffect(() => {
    if (subjectParam && !subject) setSubject(subjectParam);
  }, [subjectParam, subject]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;

    const defaultDesc =
      description.trim() ||
      `Master ${subject.trim()} from foundational principles to advanced applications with a structured skill-tree curriculum.`;

    const newRoadmap = createRoadmap(subject.trim(), defaultDesc, category);
    setSearchParams({ id: newRoadmap.id });
  };

  const handleGenerateAI = async () => {
    if (!subject.trim()) return;
    setIsGenerating(true);
    setGenerateError(null);
    setAiPreview(null);

    try {
      const preview = await generateRoadmap({
        topic: subject.trim(),
        description: aiGoal.trim() || undefined,
        category,
        nodeCount,
        experienceLevel,
      });
      setAiPreview(preview);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'AI generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAIRoadmap = () => {
    if (!aiPreview) return;

    // Create the roadmap shell
    const newRoadmap = createRoadmap(
      aiPreview.title,
      aiPreview.description,
      aiPreview.category || category
    );

    // Assign stable IDs for each node
    const nodeIds: string[] = aiPreview.nodes.map(
      (_, idx) => `node-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).substring(2, 6)}`
    );

    // Build RoadmapNode objects
    const builtNodes: RoadmapNode[] = aiPreview.nodes.map((n: AIRoadmapNodePreview, idx: number) => ({
      id: nodeIds[idx],
      title: n.title,
      subtitle: n.subtitle || n.description?.slice(0, 100) || '',
      description: n.description || '',
      difficulty: n.difficulty,
      estimatedMinutes: n.estimatedMinutes || 30,
      keyTakeaways: n.keyTakeaways && n.keyTakeaways.length > 0 ? n.keyTakeaways : [n.title],
      prerequisites: n.prerequisiteIndices.map((i) => nodeIds[i]).filter(Boolean),
      status: idx === 0 ? 'available' : 'locked',
      progress: 0,
      order: idx,
      videos: [],
    }));

    // Update the roadmap with the complete nodes array and AI metadata
    updateRoadmap(newRoadmap.id, {
      nodes: builtNodes,
      source: 'ai',
      aiGenerationPrompt: aiGoal || subject,
    });

    setAiPreview(null);
    setSearchParams({ id: newRoadmap.id });
  };

  // ─── Render: Map Editor ─────────────────────────────────────────────────────

  if (activeRoadmap) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Create another map</span>
          </button>
        </div>

        <MapEditor
          roadmap={activeRoadmap}
          onViewLearnerMode={() => navigate(`/roadmaps?id=${activeRoadmap.id}`)}
        />
      </div>
    );
  }

  // ─── Render: AI Preview Modal ───────────────────────────────────────────────

  if (aiPreview) {
    return (
      <div className="max-w-2xl mx-auto py-6">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-subtle overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-semibold mb-2">
                <Sparkles className="w-3 h-3 text-indigo-600" />
                AI-Generated Roadmap Preview
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">{aiPreview.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{aiPreview.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setAiPreview(null)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Node list */}
          <div className="px-6 py-4 max-h-[50vh] overflow-y-auto space-y-2">
            {aiPreview.nodes.map((node, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-slate-900">{node.title}</p>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      node.difficulty === 'Beginner' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      node.difficulty === 'Intermediate' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {node.difficulty}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{node.estimatedMinutes}m</span>
                  </div>
                  {node.subtitle && <p className="text-xs text-slate-500 mt-0.5">{node.subtitle}</p>}
                  {node.prerequisiteIndices.length > 0 && (
                    <p className="text-[10px] text-slate-400 mt-1">
                      Requires: {node.prerequisiteIndices.map((i) => aiPreview.nodes[i]?.title).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="px-6 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateAI}
                disabled={isGenerating}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                Regenerate
              </button>
              <button
                type="button"
                onClick={() => setAiPreview(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
            </div>
            <button
              type="button"
              onClick={handleSaveAIRoadmap}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition-all"
            >
              <Check className="w-4 h-4" />
              Save & Edit in Map Editor
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Render: Create Form ────────────────────────────────────────────────────

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-subtle space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Curriculum Architect</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Create Your Learning Map
          </h1>
          <p className="text-slate-600 text-sm mt-1 leading-relaxed">
            Design sequential modules with prerequisite chains, or let AI generate a structured roadmap for you.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 rounded-2xl p-1">
          <button
            type="button"
            onClick={() => setCreateMode('manual')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              createMode === 'manual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            Build Manually
          </button>
          <button
            type="button"
            onClick={() => setCreateMode('ai')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              createMode === 'ai' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-indigo-600" />
            Generate with AI
            <span className="px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">β</span>
          </button>
        </div>

        {/* Shared: Subject */}
        <div>
          <label htmlFor="page-subject-input" className="block text-sm font-bold text-slate-900 mb-1.5">
            What do you want to learn?
          </label>
          <input
            id="page-subject-input"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Control Systems, Quantum Computing, Linear Algebra..."
            className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-slate-50 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400 font-semibold"
            required
            autoFocus
          />
        </div>

        {/* ── MANUAL MODE ──────────────────────────────────────────────────── */}
        {createMode === 'manual' && (
          <form onSubmit={handleCreateSubmit} className="space-y-5">
            <div>
              <label htmlFor="page-description-input" className="block text-sm font-bold text-slate-900 mb-1.5">
                Description
              </label>
              <textarea
                id="page-description-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="e.g. Learn control systems from fundamentals to PID control and stability analysis..."
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-slate-50 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <label htmlFor="page-category-input" className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                Category
              </label>
              <select
                id="page-category-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:bg-white text-slate-800 font-medium cursor-pointer"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50 text-xs text-slate-600 space-y-1">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-600" /> Deliberate Order
                </span>
                <p>Break large disciplines into progressive, achievable milestones.</p>
              </div>
              <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50 text-xs text-slate-600 space-y-1">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" /> Prerequisite Chains
                </span>
                <p>Nodes stay locked until their dependencies are completed.</p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={!subject.trim()}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50"
              >
                <span>Create Map</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ── AI MODE ──────────────────────────────────────────────────────── */}
        {createMode === 'ai' && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-1.5">
                What is your learning goal? <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <textarea
                value={aiGoal}
                onChange={(e) => setAiGoal(e.target.value)}
                rows={2}
                placeholder="e.g. I want to understand enough to build a PID controller from scratch..."
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 text-slate-800 font-medium cursor-pointer"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Experience</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 text-slate-800 font-medium cursor-pointer"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Nodes</label>
                <div className="flex items-center gap-1">
                  {NODE_COUNTS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNodeCount(n)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        nodeCount === n
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {generateError && (
              <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <p>{generateError}</p>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={handleGenerateAI}
                disabled={!subject.trim() || isGenerating}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm shadow-sm transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating your roadmap...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Roadmap</span>
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-slate-400 mt-2">
                AI will structure {nodeCount} learning nodes in logical order
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
