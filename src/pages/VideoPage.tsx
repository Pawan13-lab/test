import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Plus,
  Check,
  ArrowLeft,
  BookOpen,
  GitFork,
  CheckCheck,
  Sparkles,
  Bot,
  FileText,
  Send,
  Loader2,
  ChevronDown,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { mockVideos } from '../data/mockData';
import { VideoPlayerPlaceholder } from '../components/video/VideoPlayerPlaceholder';
import { YouTubeEmbed } from '../components/video/YouTubeEmbed';
import { NotesEditor } from '../components/video/NotesEditor';
import { ReflectionPrompt } from '../components/video/ReflectionPrompt';
import { fetchYouTubeVideo } from '../services/api';
import { sendTutorMessage } from '../services/aiService';
import { YouTubeVideoResult, detectVideoSource, TutorMessage } from '../types';

type PanelTab = 'notes' | 'ai-tutor';
type ExplanationLevel = 'Beginner' | 'Intermediate' | 'Advanced';

const SUGGESTED_PROMPTS = [
  'Explain this concept simply',
  'What are the key takeaways?',
  'What should I study next?',
];

export const VideoPage: React.FC = () => {
  const { videoId = '' } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const {
    bookmarkedVideoIds,
    toggleBookmarkVideo,
    roadmaps,
    markVideoComplete,
    isVideoCompleted,
    notesList,
  } = useLearning();

  const [showNextStepBanner, setShowNextStepBanner] = useState<boolean>(false);
  const [ytVideo, setYtVideo] = useState<YouTubeVideoResult | null>(null);
  const [isLoadingYt, setIsLoadingYt] = useState<boolean>(false);

  // Panel state
  const [activeTab, setActiveTab] = useState<PanelTab>('notes');
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);

  // AI Tutor state
  const [tutorHistory, setTutorHistory] = useState<TutorMessage[]>([]);
  const [tutorInput, setTutorInput] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('Intermediate');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const videoSource = detectVideoSource(videoId);
  const isMock = videoSource === 'mock';

  const mockVideo = mockVideos.find((v) => v.id === videoId) || (isMock ? mockVideos[0] : null);

  useEffect(() => {
    if (!isMock && videoId) {
      setIsLoadingYt(true);
      fetchYouTubeVideo(videoId).then(({ result }) => {
        if (result) {
          setYtVideo(result);
        } else {
          setYtVideo({
            id: videoId,
            title: `YouTube Lesson (${videoId})`,
            channel: 'Educational Channel',
            channelId: '',
            thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
            description: 'Educational module from YouTube. Use the notes section to record key insights.',
            publishedAt: new Date().toISOString(),
            duration: 'Lesson',
            durationSeconds: 0,
            topic: 'Self-Directed Study',
          });
        }
        setIsLoadingYt(false);
      });
    }
  }, [videoId, isMock]);

  // Scroll to latest tutor message
  useEffect(() => {
    if (activeTab === 'ai-tutor') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [tutorHistory, activeTab]);

  const currentVideoId = videoId || (mockVideo ? mockVideo.id : 'unknown');
  const title = mockVideo?.title || ytVideo?.title || 'Loading lesson...';
  const channel = mockVideo?.channel || ytVideo?.channel || 'Educational Instructor';
  const description = mockVideo?.description || ytVideo?.description || '';
  const topic = mockVideo?.topic || ytVideo?.topic || 'Curated Study';
  const duration = mockVideo?.duration || ytVideo?.duration || '';
  const isBookmarked = bookmarkedVideoIds.includes(currentVideoId);
  const isCompleted = isVideoCompleted(currentVideoId);

  let foundRoadmap: typeof roadmaps[0] | null = null;
  let foundNode: typeof roadmaps[0]['nodes'][0] | null = null;

  for (const rm of roadmaps) {
    for (const n of rm.nodes) {
      if (n.videoId === currentVideoId || (n.videos || []).some((v) => v.id === currentVideoId)) {
        foundRoadmap = rm;
        foundNode = n;
        break;
      }
    }
    if (foundRoadmap) break;
  }

  const handleMarkComplete = () => {
    setShowNextStepBanner(true);
    markVideoComplete(currentVideoId, foundRoadmap, foundNode);
  };

  // Collect notes for this video as context for AI Tutor
  const notesContext = notesList
    .filter((n) => n.videoId === currentVideoId)
    .map((n) => n.content)
    .join('\n\n');

  const handleSendTutorMessage = async (messageText?: string) => {
    const msg = (messageText ?? tutorInput).trim();
    if (!msg || isTutorLoading) return;

    const userMsg: TutorMessage = { role: 'user', content: msg, timestamp: new Date().toISOString() };
    const updatedHistory = [...tutorHistory, userMsg];
    setTutorHistory(updatedHistory);
    setTutorInput('');
    setTutorError(null);
    setIsTutorLoading(true);

    try {
      const { reply } = await sendTutorMessage({
        videoTitle: title,
        nodeTitle: foundNode?.title,
        roadmapTitle: foundRoadmap?.title,
        userNotes: notesContext || undefined,
        conversationHistory: updatedHistory.slice(-6),
        message: msg,
        explanationLevel,
      });

      setTutorHistory((prev) => [
        ...prev,
        { role: 'assistant', content: reply, timestamp: new Date().toISOString() },
      ]);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'AI tutor failed. Please try again.';
      setTutorError(errMsg);
    } finally {
      setIsTutorLoading(false);
    }
  };

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-7xl mx-auto">
      {/* Back nav */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to previous page</span>
        </button>

        {foundRoadmap && (
          <Link
            to={`/roadmaps?id=${foundRoadmap.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/60 hover:bg-emerald-100 transition-colors"
          >
            <GitFork className="w-3.5 h-3.5" />
            <span>
              Roadmap: {foundRoadmap.title}
              {foundNode ? ` (${foundNode.title})` : ''}
            </span>
          </Link>
        )}
      </div>

      <div className="flex justify-end mb-3">
        <button
          type="button"
          onClick={() => setIsSidePanelOpen((isOpen) => !isOpen)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          aria-expanded={isSidePanelOpen}
          title={isSidePanelOpen ? 'Hide notes and AI tutor' : 'Show notes and AI tutor'}
        >
          {isSidePanelOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          <span>{isSidePanelOpen ? 'Hide study panel' : 'Show study panel'}</span>
        </button>
      </div>

      {/* ── Two-column layout: left = video+info, right = panel ───────────── */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* ── LEFT COLUMN — Video + Info + Actions ─────────────────────────── */}
        <div className="w-full lg:flex-1 min-w-0 space-y-4">
          {/* Video Player */}
          <section aria-label="Video Player Area">
            {isMock && mockVideo ? (
              <VideoPlayerPlaceholder video={mockVideo} />
            ) : (
              <YouTubeEmbed videoId={currentVideoId} title={title} />
            )}
          </section>

          {/* Completion Banner */}
          {showNextStepBanner && (
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-emerald-950">Lesson Completed!</h4>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Great job focusing. Continue on your structured learning path.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(foundRoadmap ? `/roadmaps?id=${foundRoadmap.id}` : '/roadmaps')}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl transition-all shadow-sm shrink-0"
              >
                Continue Roadmap →
              </button>
            </div>
          )}

          {/* Reflection Prompt */}
          {(isCompleted || showNextStepBanner) && (
            <ReflectionPrompt
              videoId={currentVideoId}
              videoTitle={title}
              roadmapId={foundRoadmap?.id}
              roadmapTitle={foundRoadmap?.title}
              nodeId={foundNode?.id}
              nodeTitle={foundNode?.title}
            />
          )}

          {/* Video Info Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {topic}
                </span>
                {duration && (
                  <>
                    <span className="text-xs font-mono text-slate-400">•</span>
                    <span className="text-xs font-mono text-slate-500">{duration}</span>
                  </>
                )}
                {!isMock && (
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    Live YouTube Lecture
                  </span>
                )}
                {isCompleted && (
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                    Completed
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {isLoadingYt ? 'Loading lecture title...' : title}
              </h1>

              <div className="mt-1.5 text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span>{channel}</span>
                <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                  Verified Instructor
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleMarkComplete}
                disabled={isCompleted}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                  isCompleted
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                    : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white'
                }`}
              >
                {isCompleted ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700 stroke-[2.5]" />
                    <span>✓ Completed</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark as Complete</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleBookmarkVideo(currentVideoId)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                  isBookmarked
                    ? 'bg-slate-100 text-slate-800 border-slate-300'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {isBookmarked ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>In Your Roadmap</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-slate-500" />
                    <span>Add to Roadmap</span>
                  </>
                )}
              </button>
            </div>

            {/* Description */}
            {description && (
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Overview & Curriculum Context
                </h4>
                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
                  {description}
                </p>
              </div>
            )}

            {/* Learning Objectives for mock lessons */}
            {mockVideo?.learningObjectives && mockVideo.learningObjectives.length > 0 && (
              <div className="pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Key Learning Objectives
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {mockVideo.learningObjectives.map((obj, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100"
                    >
                      <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
                        {i + 1}
                      </div>
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT COLUMN — Notes + AI Tutor Panel ────────────────────────── */}
        {isSidePanelOpen && <div className="w-full lg:w-[420px] xl:w-[460px] shrink-0 space-y-3">
          {/* Tab switcher */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-2xl p-1">
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'notes'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Notes</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai-tutor')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'ai-tutor'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-indigo-600" />
              <span>AI Tutor</span>
              <span className="px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">β</span>
            </button>
          </div>

          {/* Notes panel */}
          {activeTab === 'notes' && (
            <NotesEditor
              videoId={currentVideoId}
              videoTitle={title}
              roadmapId={foundRoadmap?.id}
              roadmapTitle={foundRoadmap?.title}
              nodeId={foundNode?.id}
              nodeTitle={foundNode?.title}
            />
          )}

          {/* AI Tutor panel */}
          {activeTab === 'ai-tutor' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-subtle flex flex-col" style={{ minHeight: '500px' }}>
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">AI Video Tutor</p>
                    <p className="text-[11px] text-slate-500">
                      {tutorHistory.length === 0 ? 'Ask anything about this lesson' : `${tutorHistory.filter(m => m.role === 'assistant').length} responses`}
                    </p>
                  </div>
                </div>

                {/* Explanation level */}
                <div className="relative">
                  <select
                    value={explanationLevel}
                    onChange={(e) => setExplanationLevel(e.target.value as ExplanationLevel)}
                    className="appearance-none text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg pl-2.5 pr-6 py-1.5 cursor-pointer focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
                </div>
              </div>

              {/* Chat messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: '380px' }}>
                {tutorHistory.length === 0 && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 text-center">
                      I'm aware of this video's title and your notes. I don't have access to the video transcript.
                    </p>
                    <div className="space-y-2">
                      {SUGGESTED_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => handleSendTutorMessage(prompt)}
                          className="w-full text-left text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 hover:text-indigo-900 transition-colors font-medium"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {tutorHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-slate-900 text-white rounded-br-sm'
                          : 'bg-indigo-50 text-slate-800 border border-indigo-100 rounded-bl-sm'
                      }`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex items-center gap-1 mb-1 text-[10px] font-bold text-indigo-600">
                          <Bot className="w-3 h-3" />
                          AI Tutor
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))}

                {isTutorLoading && (
                  <div className="flex justify-start">
                    <div className="bg-indigo-50 border border-indigo-100 px-3.5 py-2.5 rounded-2xl rounded-bl-sm flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                      <span className="text-xs text-indigo-700 font-medium">Thinking...</span>
                    </div>
                  </div>
                )}

                {tutorError && (
                  <div className="text-center">
                    <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                      {tutorError}
                    </p>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Input area */}
              <div className="p-3 border-t border-slate-100">
                <div className="flex items-end gap-2">
                  <textarea
                    value={tutorInput}
                    onChange={(e) => setTutorInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendTutorMessage();
                      }
                    }}
                    placeholder="Ask about this lesson... (Enter to send)"
                    rows={2}
                    className="flex-1 resize-none text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendTutorMessage()}
                    disabled={!tutorInput.trim() || isTutorLoading}
                    className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition-colors shadow-sm shrink-0"
                    title="Send message (Enter)"
                  >
                    {isTutorLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 px-1">
                  AI may make mistakes. Always verify important facts.
                </p>
              </div>
            </div>
          )}
        </div>}
      </div>
    </div>
  );
};
