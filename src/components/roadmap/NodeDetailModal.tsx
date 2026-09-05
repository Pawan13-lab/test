import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  CheckCircle2,
  Lock,
  Clock,
  BookOpen,
  Check,
  AlertCircle,
  Plus,
  Video as VideoIcon,
  Edit2,
  Trash2,
  CircleDot,
  FileText,
  HelpCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Save,
  X,
  Loader2,
} from 'lucide-react';
import { RoadmapNode, Roadmap, YouTubeVideoResult, Note, NodeQuiz } from '../../types';
import { Modal } from '../common/Modal';
import { useLearning } from '../../context/LearningContext';
import { NodeVideoSearchModal } from './NodeVideoSearchModal';
import { ProgressBar } from '../common/ProgressBar';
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

  if (!node) return null;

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
      duration: `${node.estimatedMinutes}m`,
      durationSeconds: node.estimatedMinutes * 60,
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

    // Associate note with primary video or fallback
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

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title={roadmap.title} maxWidth="lg">
        <div className="space-y-6">
          {/* 1. Header Title & Dynamic State Badge */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
                {roadmap.category}
              </span>
              <span className="text-slate-300">•</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  isCompleted
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : isInProgress
                    ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                    : status === 'available'
                    ? 'bg-sky-100 text-sky-800 border border-sky-200'
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {isCompleted && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />}
                {isInProgress && <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />}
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
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  {node.difficulty}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {node.title}
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
              {node.description || node.subtitle}
            </p>
          </div>

          {/* 2. Progress Bar */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Estimated duration: <strong>{node.estimatedMinutes} mins</strong></span>
              </span>
              <span className="font-mono text-emerald-700 font-bold">Progress: {nodeProgress}%</span>
            </div>
            <ProgressBar progress={nodeProgress} size="sm" variant={isCompleted ? 'emerald' : 'indigo'} />
          </div>

          {/* Friendly Locked Notice if locked */}
          {isLocked && (
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-950 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>This topic is locked.</span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                Complete the following prerequisite modules first to build the necessary foundation:
              </p>
              <div className="space-y-1.5 pt-1 pl-1">
                {prereqDetails.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 text-xs">
                    {p.isDone ? (
                      <span className="flex items-center gap-1 font-semibold text-emerald-700">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span className="line-through opacity-80">{p.title}</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <CircleDot className="w-3.5 h-3.5 text-sky-500" />
                        <span>{p.title}</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Numbered Curriculum Lessons List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <VideoIcon className="w-3.5 h-3.5 text-emerald-600" />
                <span>Lessons ({allVideos.length})</span>
              </h4>

              <button
                type="button"
                onClick={() => setIsVideoSearchOpen(true)}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Video</span>
              </button>
            </div>

            {allVideos.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {allVideos.map((video, idx) => {
                  const isDone = progress.completedVideos.includes(video.id);
                  const isFirstUnfinished =
                    !isDone &&
                    allVideos.findIndex((v) => !progress.completedVideos.includes(v.id)) === idx;

                  let itemStatusText = '○ Not Started';
                  let itemStatusClass = 'text-slate-500 bg-slate-100';

                  if (isDone) {
                    itemStatusText = '✓ Completed';
                    itemStatusClass = 'text-emerald-700 bg-emerald-100/80 font-bold';
                  } else if (isFirstUnfinished && isInProgress) {
                    itemStatusText = '→ In Progress';
                    itemStatusClass = 'text-indigo-700 bg-indigo-100/80 font-bold';
                  }

                  return (
                    <div
                      key={video.id}
                      className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all text-xs ${
                        isDone
                          ? 'bg-emerald-50/40 border-emerald-200/80 text-emerald-950'
                          : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-subtle'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* Number indicator */}
                        <div className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </div>

                        <div className="relative w-12 h-8 rounded-lg overflow-hidden bg-slate-900 shrink-0">
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="w-full h-full object-cover"
                          />
                          {isDone && (
                            <div className="absolute inset-0 bg-emerald-900/60 flex items-center justify-center">
                              <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="font-bold truncate text-slate-900">{video.title}</p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span>{video.duration}</span>
                            <span>•</span>
                            <span className={`px-1.5 py-0.2 rounded text-[10px] ${itemStatusClass}`}>
                              {itemStatusText}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleStartLesson(video.id)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                          isLocked
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : isDone
                            ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                            : 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>{isDone ? 'Review' : 'Watch'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
                <p className="text-xs text-slate-500">No videos attached to this topic yet.</p>
                <button
                  type="button"
                  onClick={() => setIsVideoSearchOpen(true)}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Search YouTube and attach a lesson</span>
                </button>
              </div>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* 4. My Notes Section for this Node */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-600" />
                <span>Topic Notes ({nodeNotes.length})</span>
              </h4>
            </div>

            {/* Inline Note Composer */}
            <form onSubmit={handleSaveNodeNote} className="space-y-2">
              <textarea
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                placeholder="Write your notes for this topic... (e.g. definitions, key formulas, questions)"
                rows={2}
                className="w-full p-2.5 rounded-xl text-xs text-slate-800 bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-y font-mono"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNoteContent.trim()}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 transition-colors shadow-sm"
                >
                  <Save className="w-3 h-3" />
                  <span>Save Note</span>
                </button>
              </div>
            </form>

            {/* Existing notes preview */}
            {nodeNotes.length > 0 && (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {nodeNotes.map((note) => {
                  const isEditing = editingNoteId === note.id;

                  return (
                    <div
                      key={note.id}
                      className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 text-xs space-y-1.5"
                    >
                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            rows={3}
                            className="w-full p-2 rounded-lg text-xs font-mono text-slate-800 bg-white border border-emerald-300 focus:outline-none"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-2 py-1 rounded text-[11px] font-medium text-slate-600 hover:bg-slate-200"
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
                              className="px-2.5 py-1 rounded text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-slate-800 whitespace-pre-line font-mono text-[11px] leading-relaxed">
                            {note.content}
                          </p>
                          <div className="flex items-center justify-between pt-2 mt-1 border-t border-slate-200/50 text-[10px] text-slate-400">
                            <span>
                              {new Date(note.createdAt).toLocaleDateString()}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNoteId(note.id);
                                  setEditingContent(note.content);
                                }}
                                className="text-slate-600 hover:text-slate-900 font-medium"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setNoteToDelete(note)}
                                className="text-rose-600 hover:text-rose-800 font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* 5. Quick Quiz Card */}
          <div className="p-4 bg-gradient-to-br from-indigo-50/70 to-slate-50 rounded-2xl border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-slate-900">Quick Quiz</h4>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                    {activeQuiz.questions.length} questions
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {latestQuizResult ? (
                    <span className="text-emerald-700 font-medium">
                      Latest Score: {latestQuizResult.score}/{latestQuizResult.totalQuestions} ({latestQuizResult.percentage}%)
                    </span>
                  ) : (
                    'Test your retention with active recall questions'
                  )}
                </p>
                {quizAiError && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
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
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-700 bg-white hover:bg-indigo-50 active:bg-indigo-100 border border-indigo-200 transition-all shadow-xs disabled:opacity-50"
                title="Generate AI practice questions specific to this node"
              >
                {isGeneratingQuiz ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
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
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-sm"
              >
                <span>{latestQuizResult ? 'Retake Quiz' : 'Start Quiz'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 6. Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {onEditNode && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditNode(node);
                  }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Node</span>
                </button>
              )}

              {onDeleteNode && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDeleteNode(node);
                  }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isLocked}
                onClick={() => handleStartLesson()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isCompleted ? 'Review Module' : 'Start Module'}</span>
              </button>

              {!isCompleted ? (
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={handleCompleteNode}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed border border-emerald-200 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark as Complete</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-800 bg-emerald-100 rounded-xl border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Mastered ✓</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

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
