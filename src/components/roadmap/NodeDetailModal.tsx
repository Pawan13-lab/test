import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  CheckCircle2,
  Lock,
  Clock,
  BookOpen,
  Check,
  Plus,
  Video as VideoIcon,
  Edit2,
  Trash2,
  CircleDot,
  FileText,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Save,
  X,
  Loader2,
  StickyNote,
} from 'lucide-react';
import { RoadmapNode, Roadmap, YouTubeVideoResult, Note, NodeQuiz } from '../../types';
import { useLearning } from '../../context/LearningContext';
import { NodeVideoSearchModal } from './NodeVideoSearchModal';
import { QuizModal } from '../quiz/QuizModal';
import { DeleteNoteModal } from '../notes/DeleteNoteModal';
import { generatePracticeQuestions } from '../../services/aiService';

interface NodeDetailModalProps {
  node: RoadmapNode | null;
  roadmap: Roadmap;
  isOpen: boolean;
  onClose: () => void;
  onEditNode?: (node: RoadmapNode) => void;
  onDeleteNode?: (node: RoadmapNode) => void;
}

export const NodeDetailModal: React.FC<NodeDetailModalProps> = ({
  node,
  roadmap,
  isOpen,
  onClose,
  onEditNode,
  onDeleteNode,
}) => {
  const navigate = useNavigate();
  const {
    getNodeStatus,
    getNodeProgress,
    markNodeComplete,
    addVideoToNode,
    startNode,
    progress,
    notesList,
    createNote,
    updateNote,
    deleteNote,
    getQuizForNode,
    getLatestQuizResult,
  } = useLearning();

  const [isVideoSearchOpen, setIsVideoSearchOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);

  // AI Quiz state
  const [customQuiz, setCustomQuiz] = useState<NodeQuiz | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizAiError, setQuizAiError] = useState<string | null>(null);

  // Notes state inside node workspace
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  // Lock body scroll and listen for Escape key when open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !node) return null;

  const status = getNodeStatus(node, roadmap);
  const nodeProgress = getNodeProgress(node);
  const isCompleted = status === 'completed';
  const isLocked = status === 'locked';
  const isInProgress = status === 'in_progress';

  const attachedVideos = node.videos || [];
  const allVideos = [...attachedVideos];
  if (node.videoId && !allVideos.some((v) => v.id === node.videoId)) {
    allVideos.unshift({
      id: node.videoId,
      title: node.title,
      channel: 'Curated Lecture',
      channelId: '',
      thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
      description: node.description || node.subtitle || '',
      publishedAt: '',
      duration: `${node.estimatedMinutes || 60}m`,
      durationSeconds: (node.estimatedMinutes || 60) * 60,
      topic: roadmap.category,
    });
  }

  // Find all notes associated with this node directly or via its videos
  const nodeVideoIds = allVideos.map((v) => v.id);
  const nodeNotes = notesList.filter(
    (n) => n.nodeId === node.id || nodeVideoIds.includes(n.videoId)
  );

  // Quiz for this node
  const standardQuiz = getQuizForNode(node.id, node.title);
  const activeQuiz = customQuiz || standardQuiz;
  const latestQuizResult = getLatestQuizResult(node.id);

  const handleGenerateAIQuestions = async () => {
    setIsGeneratingQuiz(true);
    setQuizAiError(null);
    try {
      const res = await generatePracticeQuestions({
        nodeTitle: node.title,
        description: node.description || node.subtitle,
        videoTitles: allVideos.map((v) => v.title),
      });

      if (!res.questions || res.questions.length === 0) {
        throw new Error('No practice questions were generated.');
      }

      const aiQuiz: NodeQuiz = {
        quizId: `ai-quiz-${node.id}-${Date.now()}`,
        nodeId: node.id,
        title: `AI Practice: ${node.title}`,
        description: 'Dynamically generated active recall questions grounded in this module.',
        questions: res.questions,
      };

      setCustomQuiz(aiQuiz);
      setIsQuizOpen(true);
    } catch (err) {
      setQuizAiError(err instanceof Error ? err.message : 'Failed to generate AI questions');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  // Prerequisite details for friendly locked notice
  const prereqDetails = (node.prerequisites || [])
    .map((pId) => {
      const parent = roadmap.nodes.find((n) => n.id === pId);
      if (!parent) return null;
      const parentStatus = getNodeStatus(parent, roadmap);
      return {
        id: parent.id,
        title: parent.title,
        isDone: parentStatus === 'completed',
      };
    })
    .filter(Boolean) as { id: string; title: string; isDone: boolean }[];

  const handleStartLesson = (targetVideoId?: string) => {
    if (isLocked) return;

    startNode(node.id);
    onClose();

    if (targetVideoId) {
      navigate(`/video/${targetVideoId}`);
    } else if (allVideos.length > 0) {
      const nextUncompleted =
        allVideos.find((v) => !progress.completedVideos.includes(v.id)) || allVideos[0];
      navigate(`/video/${nextUncompleted.id}`);
    } else {
      navigate('/explore');
    }
  };

  const handleCompleteNode = () => {
    if (isLocked) return;
    markNodeComplete(roadmap.id, node.id);
  };

  const handleAddVideo = (video: YouTubeVideoResult) => {
    addVideoToNode(roadmap.id, node.id, video);
  };

  const handleSaveNodeNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    const primaryVideoId = allVideos[0]?.id || `node-${node.id}`;
    const primaryVideoTitle = allVideos[0]?.title || node.title;

    createNote({
      videoId: primaryVideoId,
      videoTitle: primaryVideoTitle,
      roadmapId: roadmap.id,
      roadmapTitle: roadmap.title,
      nodeId: node.id,
      nodeTitle: node.title,
      content: newNoteContent.trim(),
    });

    setNewNoteContent('');
  };

  // Helper to format notes: keep sans-serif for regular text, use monospace only for formulas/code in backticks
  const renderNoteContent = (text: string) => {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="font-mono text-[13px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-medium"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <>
      {/* Side Panel Drawer Overlay */}
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-fadeIn"
          onClick={onClose}
          aria-hidden="true"
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Topic details: ${node.title}`}
            className="w-screen max-w-full sm:max-w-xl md:max-w-2xl bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300 relative z-10"
          >
            {/* 1. Clear Panel Header (Sticky Top) */}
            <div className="shrink-0 px-6 py-5 border-b border-slate-100 bg-white/95 backdrop-blur-sm sticky top-0 z-20">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  {/* Badges: Category, Status, Difficulty */}
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {roadmap.category || 'Topic'}
                    </span>

                    {/* Status badge matching app green / warm amber */}
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                        isCompleted
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : isInProgress
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : status === 'available'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {isCompleted && <Check className="w-3.5 h-3.5 text-emerald-700 stroke-[3]" />}
                      {isInProgress && <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
                      {isLocked && <Lock className="w-3 h-3 text-slate-400" />}
                      <span>
                        {isCompleted
                          ? 'COMPLETED'
                          : isInProgress
                          ? 'IN PROGRESS'
                          : status === 'available'
                          ? 'AVAILABLE'
                          : 'LOCKED'}
                      </span>
                    </span>

                    {node.difficulty && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {node.difficulty}
                      </span>
                    )}
                  </div>

                  {/* Topic Title */}
                  <h2
                    id="panel-title"
                    className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug"
                  >
                    {node.title}
                  </h2>

                  {/* Topic Subtitle / Description */}
                  {(node.description || node.subtitle) && (
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 font-medium leading-relaxed">
                      {node.description || node.subtitle}
                    </p>
                  )}
                </div>

                {/* Chunky Round Close Button */}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 2. Unified Scrollable Panel Body (Single clean scrollbar) */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-7 space-y-6">
              {/* 2A. Proper Progress Card (App Green with readable 0% label) */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50/80 to-teal-50/40 rounded-2xl border-2 border-emerald-100/90 shadow-xs space-y-3">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700">
                  <div className="flex items-center gap-2 text-slate-600">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-emerald-700" />
                    </div>
                    <span>
                      Estimated duration: <strong className="text-slate-900">{node.estimatedMinutes || 60} mins</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs uppercase tracking-wider text-slate-500 font-extrabold">Progress:</span>
                    <span className="font-sans font-extrabold text-sm sm:text-base text-emerald-700 bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200 shadow-xs">
                      {nodeProgress}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar Track & Chunky Green Fill */}
                <div className="w-full bg-emerald-200/50 rounded-full h-3 p-0.5 overflow-hidden border border-emerald-200/60">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500 shadow-sm"
                    style={{ width: `${Math.max(nodeProgress, nodeProgress > 0 ? 3 : 0)}%` }}
                  />
                </div>
              </div>

              {/* Friendly Locked Notice if locked */}
              {isLocked && (
                <div className="p-4 sm:p-5 bg-amber-50/80 rounded-2xl border-2 border-amber-200 text-amber-950 text-xs sm:text-sm space-y-2.5">
                  <div className="flex items-center gap-2 font-black text-amber-900">
                    <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>This topic is locked</span>
                  </div>
                  <p className="text-amber-800 leading-relaxed font-medium">
                    Complete the following prerequisite modules first to unlock this topic:
                  </p>
                  <div className="space-y-1.5 pt-1 pl-1">
                    {prereqDetails.map((p) => (
                      <div key={p.id} className="flex items-center gap-2 text-xs">
                        {p.isDone ? (
                          <span className="flex items-center gap-1.5 font-bold text-emerald-700">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span className="line-through opacity-70">{p.title}</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                            <CircleDot className="w-3.5 h-3.5 text-amber-500" />
                            <span>{p.title}</span>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2B. Lessons Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <VideoIcon className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                      Lessons ({allVideos.length})
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsVideoSearchOpen(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200 shadow-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Add Video</span>
                  </button>
                </div>

                {allVideos.length > 0 ? (
                  <div className="space-y-2.5">
                    {allVideos.map((video, idx) => {
                      const isDone = progress.completedVideos.includes(video.id);
                      const isFirstUnfinished =
                        !isDone &&
                        allVideos.findIndex((v) => !progress.completedVideos.includes(v.id)) === idx;

                      let itemStatusText = 'Not Started';
                      let itemStatusClass = 'text-slate-500 bg-slate-100 border-slate-200';

                      if (isDone) {
                        itemStatusText = 'Completed';
                        itemStatusClass = 'text-emerald-700 bg-emerald-100 border-emerald-200 font-bold';
                      } else if (isFirstUnfinished && isInProgress) {
                        itemStatusText = 'In Progress';
                        itemStatusClass = 'text-amber-800 bg-amber-100 border-amber-200 font-bold';
                      }

                      return (
                        <div
                          key={video.id}
                          className={`group flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 transition-all ${
                            isDone
                              ? 'bg-emerald-50/30 border-emerald-200/80 hover:border-emerald-300'
                              : 'bg-white border-slate-100 hover:border-emerald-200 shadow-subtle hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Number indicator */}
                            <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 font-extrabold text-xs flex items-center justify-center shrink-0">
                              {idx + 1}
                            </div>

                            {/* Cleaner thumbnail with Play overlay */}
                            <div className="relative w-16 h-11 sm:w-20 sm:h-12 rounded-xl overflow-hidden bg-slate-900 shrink-0 shadow-xs border border-slate-200/60">
                              <img
                                src={video.thumbnail}
                                alt={video.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              />
                              <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center group-hover:bg-slate-950/20 transition-colors">
                                {isDone ? (
                                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                                  </div>
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-white/90 text-emerald-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                                    <Play className="w-3 h-3 fill-current ml-0.5" />
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="min-w-0">
                              <p className="font-extrabold text-xs sm:text-sm truncate text-slate-900 group-hover:text-emerald-700 transition-colors">
                                {video.title}
                              </p>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                                <span className="font-medium">{video.duration}</span>
                                <span>•</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] border ${itemStatusClass}`}>
                                  {itemStatusText}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Chunky 3D Watch Button (Primary Action) */}
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => handleStartLesson(video.id)}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold text-xs tracking-wide shrink-0 transition-all ${
                              isLocked
                                ? 'bg-slate-200 text-slate-400 border-b-4 border-slate-300 cursor-not-allowed'
                                : isDone
                                ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-b-4 border-emerald-300 active:border-b-0 active:translate-y-1'
                                : 'bg-emerald-500 hover:bg-emerald-600 text-white border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 shadow-sm'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{isDone ? 'Review' : 'Watch'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 text-center">
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">No videos attached to this topic yet.</p>
                    <button
                      type="button"
                      onClick={() => setIsVideoSearchOpen(true)}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Search YouTube & attach a lesson</span>
                    </button>
                  </div>
                )}
              </div>

              <hr className="border-slate-100" />

              {/* 2C. Topic Notes Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <FileText className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                      Topic Notes ({nodeNotes.length})
                    </h3>
                  </div>
                </div>

                {/* Larger Textarea Notes Input with visible focus state & Chunky Save Note button */}
                <form onSubmit={handleSaveNodeNote} className="space-y-3">
                  <div className="relative">
                    <textarea
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      placeholder="Write your notes for this topic... (e.g. definitions, key formulas, questions)"
                      rows={3}
                      className="w-full p-3.5 sm:p-4 rounded-2xl text-sm font-sans text-slate-800 bg-slate-50 border-2 border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 focus:outline-none transition-all placeholder:text-slate-400 resize-y shadow-inner"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!newNoteContent.trim()}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
                        !newNoteContent.trim()
                          ? 'bg-slate-200 text-slate-400 border-b-4 border-slate-300 cursor-not-allowed'
                          : 'bg-emerald-500 hover:bg-emerald-600 text-white border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 shadow-sm'
                      }`}
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Note</span>
                    </button>
                  </div>
                </form>

                {/* Notes List (No nested scrollbar, natural scroll flow) */}
                {nodeNotes.length > 0 ? (
                  <div className="space-y-3">
                    {nodeNotes.map((note) => {
                      const isEditing = editingNoteId === note.id;

                      return (
                        <div
                          key={note.id}
                          className="p-4 sm:p-5 rounded-2xl border-2 border-slate-100 hover:border-slate-200 bg-white shadow-subtle hover:shadow-sm transition-all space-y-3"
                        >
                          {isEditing ? (
                            <div className="space-y-3">
                              <textarea
                                value={editingContent}
                                onChange={(e) => setEditingContent(e.target.value)}
                                rows={3}
                                className="w-full p-3.5 rounded-xl text-[14px] sm:text-[15px] font-sans text-slate-800 bg-slate-50 border-2 border-emerald-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
                              />
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingNoteId(null)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingContent.trim()) {
                                      updateNote(note.id, editingContent.trim());
                                      setEditingNoteId(null);
                                    }
                                  }}
                                  className="px-4 py-1.5 rounded-xl text-xs font-extrabold text-white bg-emerald-500 hover:bg-emerald-600 border-b-2 border-emerald-700 active:translate-y-0.5 shadow-xs transition-all"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="text-[14px] sm:text-[15px] font-sans text-slate-800 leading-relaxed whitespace-pre-wrap">
                                {renderNoteContent(note.content)}
                              </div>

                              <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-100 text-xs">
                                <span className="text-slate-400 font-medium">
                                  {new Date(note.createdAt).toLocaleDateString('en-GB')}
                                </span>
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingNoteId(note.id);
                                      setEditingContent(note.content);
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setNoteToDelete(note)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Friendly Empty State for Notes */
                  <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 text-center flex flex-col items-center justify-center space-y-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                      <StickyNote className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h5 className="font-extrabold text-sm sm:text-base text-slate-800">No notes yet for this topic</h5>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
                      Capture key definitions, formulas, or personal insights above to reinforce your understanding and active recall.
                    </p>
                  </div>
                )}
              </div>

              <hr className="border-slate-100" />

              {/* 2D. Practice / Quick Quiz Card */}
              <div className="p-4 sm:p-5 bg-gradient-to-br from-emerald-50/50 via-slate-50 to-teal-50/30 rounded-2xl border-2 border-emerald-100/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0 border-b-2 border-emerald-800">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-sm sm:text-base text-slate-900">Topic Quiz</h4>
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {activeQuiz.questions.length} questions
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">
                      {latestQuizResult ? (
                        <span className="text-emerald-700 font-bold">
                          Latest Score: {latestQuizResult.score}/{latestQuizResult.totalQuestions} ({latestQuizResult.percentage}%)
                        </span>
                      ) : (
                        'Test your retention with active recall practice questions'
                      )}
                    </p>
                    {quizAiError && (
                      <p className="text-[11px] text-rose-600 mt-1 font-bold">
                        {quizAiError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    disabled={isGeneratingQuiz}
                    onClick={handleGenerateAIQuestions}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-white hover:bg-emerald-50 active:bg-emerald-100 border border-emerald-200 transition-all shadow-xs disabled:opacity-50"
                    title="Generate AI practice questions specific to this node"
                  >
                    {isGeneratingQuiz ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        <span>AI Questions</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCustomQuiz(null);
                      setIsQuizOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-emerald-500 hover:bg-emerald-600 border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 transition-all shadow-sm"
                  >
                    <span>{latestQuizResult ? 'Retake Quiz' : 'Start Quiz'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Panel Footer (Pinned Bottom Action Bar) */}
            <div className="shrink-0 p-4 sm:p-5 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 sticky bottom-0 z-20">
              <div className="flex items-center gap-2">
                {onEditNode && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEditNode(node);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition-colors shadow-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Topic</span>
                  </button>
                )}

                {onDeleteNode && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDeleteNode(node);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {!isCompleted ? (
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={handleCompleteNode}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed border border-emerald-200 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark Complete</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-emerald-800 bg-emerald-100 rounded-xl border border-emerald-200">
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Mastered ✓</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleStartLesson()}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
                    isLocked
                      ? 'bg-slate-200 text-slate-400 border-b-4 border-slate-300 cursor-not-allowed'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 shadow-sm'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isCompleted ? 'Review Module' : 'Continue Lesson'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* YouTube Video Search Modal */}
      <NodeVideoSearchModal
        isOpen={isVideoSearchOpen}
        onClose={() => setIsVideoSearchOpen(false)}
        node={node}
        onAddVideo={handleAddVideo}
      />

      {/* Interactive Quiz Modal */}
      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => {
          setIsQuizOpen(false);
          setCustomQuiz(null);
        }}
        quiz={activeQuiz}
        roadmapId={roadmap.id}
        roadmapTitle={roadmap.title}
        nodeTitle={node.title}
      />

      {/* Delete Note Confirmation Modal */}
      <DeleteNoteModal
        isOpen={Boolean(noteToDelete)}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
            setNoteToDelete(null);
          }
        }}
        notePreview={noteToDelete?.content}
      />
    </>
  );
};
