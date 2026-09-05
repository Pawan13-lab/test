import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  BookOpen,
  Bookmark,
  Plus,
  Edit2,
  CheckCircle2,
  Clock,
  Video as VideoIcon,
  Sparkles,
  Trophy,
  FileText,
  HelpCircle,
  Award,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { ProgressBar } from '../components/common/ProgressBar';
import { VideoCard } from '../components/cards/VideoCard';
import { mockVideos } from '../data/mockData';

export const MyLearningPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    roadmaps,
    bookmarkedVideoIds,
    setActiveRoadmapId,
    getRoadmapProgress,
    getNextLearningItem,
    progress,
    notesList,
    quizResults,
  } = useLearning();

  const savedVideos = mockVideos.filter((v) => bookmarkedVideoIds.includes(v.id));

  // Split roadmaps into Active (< 100%) and Completed (= 100%)
  const activeRoadmaps = roadmaps.filter((rm) => {
    const { percent } = getRoadmapProgress(rm);
    return percent < 100;
  });

  const completedRoadmaps = roadmaps.filter((rm) => {
    const { percent, totalCount } = getRoadmapProgress(rm);
    return totalCount > 0 && percent === 100;
  });

  const recentlyLearnedItems = progress.recentlyLearned || [];

  return (
    <div className="space-y-10 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold mb-2">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
            <span>Continuous Academic Progression</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            My Learning
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your progress across active disciplines, review completed milestones, and resume study.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/create-map')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Map</span>
        </button>
      </div>

      {/* 1. Active Learning Roadmaps Section */}
      <section aria-labelledby="active-roadmaps-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="active-roadmaps-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-500" />
            <span>Active Roadmaps ({activeRoadmaps.length})</span>
          </h2>
          <span className="text-xs text-slate-400 font-medium">In Progress</span>
        </div>

        {activeRoadmaps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeRoadmaps.map((roadmap) => {
              const { percent, completedCount, totalCount } = getRoadmapProgress(roadmap);
              const nextItem = getNextLearningItem(roadmap);

              return (
                <div
                  key={roadmap.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle hover:shadow-card hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/50 truncate max-w-[150px]">
                        {roadmap.category}
                      </span>
                      <span className="font-mono font-bold text-slate-700">
                        {percent}% complete
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 mb-1 truncate">
                      {roadmap.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                      {roadmap.description}
                    </p>

                    <div className="space-y-1 mb-4">
                      <ProgressBar progress={percent} size="md" variant="emerald" />
                      <div className="text-[11px] font-medium text-slate-400 text-right">
                        {completedCount} of {totalCount} topics completed
                      </div>
                    </div>

                    {nextItem.node && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Next Learning Step
                        </div>
                        <div className="font-semibold text-slate-800 text-sm truncate">
                          {nextItem.node.title}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoadmapId(roadmap.id);
                        if (nextItem.videoId) {
                          navigate(`/video/${nextItem.videoId}`);
                        } else {
                          navigate(`/roadmaps?id=${roadmap.id}`);
                        }
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 active:scale-98 transition-all shadow-sm group"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoadmapId(roadmap.id);
                        navigate(`/roadmaps?id=${roadmap.id}`);
                      }}
                      className="px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
                      title="Open skill tree roadmap"
                    >
                      Map
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/create-map?id=${roadmap.id}`)}
                      className="p-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
                      title="Edit roadmap structure"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-300 p-6 space-y-2">
            <p className="text-sm font-bold text-slate-700">All your active roadmaps are completed!</p>
            <p className="text-xs text-slate-500">Create a new learning map to master another discipline.</p>
            <button
              type="button"
              onClick={() => navigate('/create-map')}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Learning Map</span>
            </button>
          </div>
        )}
      </section>

      {/* 2. Completed Roadmaps Section (Requirement 7) */}
      {completedRoadmaps.length > 0 && (
        <section aria-labelledby="completed-roadmaps-heading" className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h2 id="completed-roadmaps-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Completed Roadmaps ({completedRoadmaps.length})</span>
            </h2>
            <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              100% Mastered
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedRoadmaps.map((roadmap) => (
              <div
                key={roadmap.id}
                className="bg-emerald-50/40 rounded-2xl border border-emerald-200/80 p-6 shadow-subtle flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                      {roadmap.category}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-800 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>100% Mastered</span>
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-1">
                    {roadmap.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                    {roadmap.description}
                  </p>
                  <ProgressBar progress={100} size="sm" variant="emerald" />
                </div>

                <div className="mt-6 pt-3 border-t border-emerald-200/50 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoadmapId(roadmap.id);
                      navigate(`/roadmaps?id=${roadmap.id}`);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 transition-colors"
                  >
                    Review Skill Tree
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Recently Learned Section (Requirement 7) */}
      <section aria-labelledby="recently-learned-heading" className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="recently-learned-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>Recently Learned</span>
            </h2>
            <p className="text-xs text-slate-500">
              Chronological log of completed educational lessons and modules
            </p>
          </div>
        </div>

        {recentlyLearnedItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentlyLearnedItems.slice(0, 6).map((item) => (
              <div
                key={`${item.id}-${item.completedAt}`}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-subtle hover:border-slate-300 transition-all flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">
                    {item.roadmapTitle}
                  </span>
                  <p className="font-bold text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Completed {new Date(item.completedAt).toLocaleDateString()}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (item.type === 'video') {
                      navigate(`/video/${item.id}`);
                    } else {
                      setActiveRoadmapId(item.roadmapId);
                      navigate(`/roadmaps?id=${item.roadmapId}`);
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 shrink-0 transition-colors"
                >
                  Review
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-white rounded-2xl border border-dashed border-slate-200 p-6 text-xs text-slate-500">
            No recently completed topics yet. Open a roadmap and complete your first milestone!
          </div>
        )}
      </section>

      {/* 4. Recent Notes Section (Section 16) */}
      <section aria-labelledby="recent-notes-heading" className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="recent-notes-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Recent Notes ({notesList.length})</span>
            </h2>
            <p className="text-xs text-slate-500">Key insights and study summaries captured during your lessons</p>
          </div>
          <button
            onClick={() => navigate('/notes')}
            className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
          >
            <span>View All Notes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {notesList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notesList.slice(0, 3).map((note) => (
              <div
                key={note.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-subtle hover:border-slate-300 transition-all flex flex-col justify-between space-y-2.5 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1">
                    <span className="font-bold text-emerald-700 uppercase tracking-wider truncate max-w-[140px]">
                      {note.nodeTitle || note.roadmapTitle || 'Note'}
                    </span>
                    <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="font-mono text-slate-800 line-clamp-3 leading-relaxed">
                    "{note.content}"
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 truncate max-w-[150px]">
                    {note.videoTitle || 'Lesson Note'}
                  </span>
                  {note.videoId && (
                    <button
                      type="button"
                      onClick={() => navigate(`/video/${note.videoId}`)}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      Open Video →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 bg-white rounded-2xl border border-dashed border-slate-200 p-6 text-xs text-slate-500">
            No notes written yet. Write down key ideas as you watch lessons!
          </div>
        )}
      </section>

      {/* 5. Quiz Activity Section (Section 16) */}
      <section aria-labelledby="quiz-activity-heading" className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="quiz-activity-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-600" />
              <span>Quiz Activity ({quizResults.length})</span>
            </h2>
            <p className="text-xs text-slate-500">Active recall self-assessment records</p>
          </div>
        </div>

        {quizResults.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quizResults.slice(0, 3).map((res) => (
              <div
                key={`${res.quizId}-${res.completedAt}`}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-subtle flex items-center justify-between text-xs"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {res.roadmapTitle || 'Curriculum Quiz'}
                  </span>
                  <p className="font-bold text-slate-900 text-sm">{res.nodeTitle || 'Topic Quiz'}</p>
                  <p className="text-[11px] text-slate-500">
                    Taken {new Date(res.completedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="text-right pl-3">
                  <div className="font-mono font-extrabold text-base text-indigo-700">
                    Score: {res.score} / {res.totalQuestions}
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                    {res.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 bg-white rounded-2xl border border-dashed border-slate-200 p-6 text-xs text-slate-500">
            No quizzes completed yet. Test yourself from any topic learning page!
          </div>
        )}
      </section>

      {/* 6. Bookmarked / Saved Educational Modules */}
      <section aria-labelledby="saved-modules-heading" className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="saved-modules-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-emerald-600" />
              <span>Saved for Review ({savedVideos.length})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Videos added to your personal curriculum queue
            </p>
          </div>

          <button
            onClick={() => navigate('/explore')}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Find more content →
          </button>
        </div>

        {savedVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-300 p-6">
            <p className="text-xs text-slate-500">No saved modules yet.</p>
            <button
              onClick={() => navigate('/explore')}
              className="mt-3 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white"
            >
              Explore Educational Catalog
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
