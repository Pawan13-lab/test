import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Flame,
  CheckCircle2,
  Clock,
  BookOpen,
  Compass,
  ArrowRight,
  Sparkles,
  Play,
  Layers,
  Video as VideoIcon,
  Check,
  FileText,
  HelpCircle,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { mockTopics } from '../data/mockData';
import { TopicCard } from '../components/cards/TopicCard';
import { ProgressBar } from '../components/common/ProgressBar';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    roadmaps,
    activeRoadmap,
    setActiveRoadmapId,
    dailyGoal,
    getRoadmapProgress,
    getNextLearningItem,
    getOverallStats,
    progress,
    notesList,
    quizResults,
    totalNotesCount,
    totalQuizzesCount,
  } = useLearning();

  const [searchQuery, setSearchQuery] = useState('');

  const stats = getOverallStats();

  // Find the best roadmap to continue learning:
  // Priority: activeRoadmap if not completed, otherwise first incomplete roadmap, otherwise activeRoadmap
  const activeRmProgress = getRoadmapProgress(activeRoadmap);
  const primaryRoadmap =
    activeRmProgress.percent < 100
      ? activeRoadmap
      : roadmaps.find((r) => getRoadmapProgress(r).percent < 100) || activeRoadmap;

  const primaryProgress = getRoadmapProgress(primaryRoadmap);
  const nextItem = getNextLearningItem(primaryRoadmap);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const handleContinueLearning = () => {
    setActiveRoadmapId(primaryRoadmap.id);
    if (nextItem.videoId) {
      navigate(`/video/${nextItem.videoId}`);
    } else {
      navigate(`/roadmaps?id=${primaryRoadmap.id}`);
    }
  };

  return (
    <div className="space-y-10">
      {/* Top Welcome & Brand Hero */}
      <div className="text-center sm:text-left pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Intentional, Anti-Doomscrolling Education</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          LearnPath
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-xl">
          Master rigorous academic disciplines with structured skill trees — without distractions, shorts, or algorithmic rabbit holes.
        </p>
      </div>

      {/* Large Search Box */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-3 sm:p-4 shadow-subtle hover:shadow-card transition-all">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What do you want to learn? (e.g. Control Systems, Laplace Transform)..."
            className="w-full pl-3 pr-28 py-3.5 text-base sm:text-lg bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none font-medium"
          />
          <button
            type="submit"
            className="absolute right-2 px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>Search</span>
            <ArrowRight className="w-4 h-4 hidden sm:inline" />
          </button>
        </form>

        {/* Quick topic tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 mt-2 border-t border-slate-100 px-2">
          <span className="text-xs text-slate-400 font-medium mr-1">Popular subjects:</span>
          {['Control Systems', 'Laplace Transform', 'Linear Algebra', 'PID Control', 'Python'].map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => navigate(`/explore?q=${encodeURIComponent(topic)}`)}
              className="text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1 rounded-lg transition-colors"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Real Progress Dashboard: Learning Focus & Actual Stats (Section 8) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Goal Widget */}
        <section
          aria-labelledby="todays-goal-heading"
          className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-card border border-slate-800 flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold">
                Today&apos;s Focus
              </span>
              <span className="flex items-center gap-1 text-xs text-amber-400 font-semibold">
                <Flame className="w-3.5 h-3.5 fill-current" />
                {dailyGoal.streakDays}-Day Streak
              </span>
            </div>

            <h2 id="todays-goal-heading" className="text-xl sm:text-2xl font-bold tracking-tight">
              Deliberate Study Milestone
            </h2>

            <p className="text-slate-300 text-xs sm:text-sm max-w-md leading-relaxed">
              No algorithmic feeds or auto-playing videos. Just intentional learning along your curriculum.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-extrabold font-mono text-emerald-400">
                {dailyGoal.completedMinutes}
              </div>
              <span className="text-xs text-slate-300">/ {dailyGoal.targetMinutes} minutes today</span>
            </div>

            <div className="w-full sm:w-48 bg-white/15 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (dailyGoal.completedMinutes / dailyGoal.targetMinutes) * 100)}%`
                }}
              />
            </div>
          </div>
        </section>

        {/* Real Learning Summary Card as required in Section 8 */}
        <section
          aria-label="Your Learning Summary"
          className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-subtle flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>Your Learning</span>
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Curriculum Activity
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live progress derived from your learning milestones.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4 text-center">
            <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-xl font-extrabold font-mono text-slate-900">
                {stats.totalRoadmaps}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Roadmaps</div>
            </div>

            <div className="p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
              <div className="text-xl font-extrabold font-mono text-emerald-700">
                {stats.completedTopics}
              </div>
              <div className="text-[11px] text-emerald-800 mt-0.5">Topics Done</div>
            </div>

            <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-xl font-extrabold font-mono text-slate-800">
                {totalNotesCount}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Notes</div>
            </div>

            <div className="p-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-100">
              <div className="text-xl font-extrabold font-mono text-indigo-700">
                {totalQuizzesCount}
              </div>
              <div className="text-[11px] text-indigo-800 mt-0.5">Quizzes</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/my-learning')}
            className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors border border-emerald-200/60"
          >
            <span>Open Learning Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      </div>

      {/* Continue Learning Hero Card (Section 6 & 8) */}
      <section aria-labelledby="continue-learning-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="continue-learning-heading" className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Continue Learning
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Resume your active milestone in {primaryRoadmap.title}
            </p>
          </div>
          <button
            onClick={() => navigate('/my-learning')}
            className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>All Roadmaps</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dynamic Primary Continue Learning Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-subtle hover:border-slate-300 transition-all">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                  {primaryRoadmap.category}
                </span>
                <span className="text-slate-400">•</span>
                <span className="font-bold text-slate-700">{primaryRoadmap.title}</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
                {nextItem.node?.title || primaryRoadmap.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {nextItem.node?.description || nextItem.node?.subtitle || primaryRoadmap.description}
              </p>

              {/* Real Progress Bar */}
              <div className="pt-2 max-w-md space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                  <span>Curriculum Progress</span>
                  <span className="font-mono text-emerald-700">{primaryProgress.percent}% complete</span>
                </div>
                <ProgressBar progress={primaryProgress.percent} size="sm" variant="emerald" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate(`/roadmaps?id=${primaryRoadmap.id}`)}
                className="px-4 py-3 rounded-2xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                View Skill Tree
              </button>

              <button
                type="button"
                onClick={handleContinueLearning}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-98 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all group"
              >
                <Play className="w-4 h-4 fill-current text-emerald-400" />
                <span>Continue Learning</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Roadmaps Quick-Grid if more roadmaps exist */}
        {roadmaps.length > 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {roadmaps
              .filter((rm) => rm.id !== primaryRoadmap.id)
              .slice(0, 3)
              .map((rm) => {
                const rmProg = getRoadmapProgress(rm);
                const rmNext = getNextLearningItem(rm);

                return (
                  <div
                    key={rm.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="text-slate-500 font-medium truncate max-w-[130px]">
                          {rm.category}
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {rmProg.percent}%
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-base truncate">
                        {rm.title}
                      </h4>

                      <div className="mt-2">
                        <ProgressBar progress={rmProg.percent} size="sm" variant="emerald" />
                      </div>

                      <p className="text-[11px] text-slate-500 mt-2 truncate">
                        {rmNext.statusText}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoadmapId(rm.id);
                        if (rmNext.videoId) {
                          navigate(`/video/${rmNext.videoId}`);
                        } else {
                          navigate(`/roadmaps?id=${rm.id}`);
                        }
                      }}
                      className="w-full flex items-center justify-center gap-1 py-2 text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      {/* Recent Learning Activity Section (Section 15) */}
      <section aria-label="Recent Learning Activity" className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Recent Learning</h3>
            <p className="text-xs text-slate-500">Live milestones and active recall activity from your sessions</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="text-slate-700 bg-slate-100 px-3 py-1 rounded-xl">
              {totalNotesCount} {totalNotesCount === 1 ? 'note' : 'notes'} created
            </span>
            <span className="text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-3 py-1 rounded-xl">
              {totalQuizzesCount} {totalQuizzesCount === 1 ? 'quiz' : 'quizzes'} completed
            </span>
          </div>
        </div>

        {progress.recentlyLearned.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {progress.recentlyLearned.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100/90 flex items-center gap-3 text-xs"
              >
                <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">
                    ✓ Completed: {item.title}
                  </p>
                  <p className="text-[11px] text-emerald-800 truncate">
                    {item.roadmapTitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">
            No completed lessons yet. Dive into a topic above to begin!
          </p>
        )}
      </section>

      {/* Explore Topics Section */}
      <section aria-labelledby="explore-topics-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="explore-topics-heading" className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Explore Topics
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Structured domains curated for deep academic understanding
            </p>
          </div>
          <button
            onClick={() => navigate('/explore')}
            className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <Compass className="w-4 h-4" />
            <span>Browse Library</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mockTopics.map((topic) => (
            <TopicCard key={topic.id} topic={topic} />
          ))}
        </div>
      </section>
    </div>
  );
};
