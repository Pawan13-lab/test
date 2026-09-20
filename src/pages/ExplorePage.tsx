import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  ShieldCheck,
  X,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Info,
} from 'lucide-react';
import { VideoCard } from '../components/cards/VideoCard';
import { SkeletonCardGrid } from '../components/common/SkeletonCard';
import { searchYouTube, checkBackendHealth, ApiError } from '../services/api';
import { YouTubeVideoResult } from '../types';
import { useLearning } from '../context/LearningContext';
import { mockVideos } from '../data/mockData';

const TOPIC_FILTERS = [
  'All',
  'Control Systems',
  'Mathematics',
  'Programming',
  'Physics',
  'Electronics',
  'Machine Learning',
];

export const ExplorePage: React.FC = () => {
  const { progress } = useLearning();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || searchParams.get('search') || '';
  const urlTopic = searchParams.get('topic') || '';

  // Current input field state
  const [inputValue, setInputValue] = useState(urlQuery || urlTopic);
  // Active search query that produced the current results
  const [activeQuery, setActiveQuery] = useState(urlQuery || urlTopic || 'Control Systems');
  const [selectedTopic, setSelectedTopic] = useState(urlTopic || (urlQuery ? 'All' : 'Control Systems'));

  const [videos, setVideos] = useState<YouTubeVideoResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const [backendStatus, setBackendStatus] = useState<{ reachable: boolean; youtubeConfigured: boolean } | null>(null);

  const recommendedVideos = useMemo(() => {
    const watchedTopics = new Set(
      mockVideos
        .filter((video) => progress.completedVideos.includes(video.id) || video.id === progress.lastWatchedVideoId)
        .map((video) => video.topic.toLowerCase())
    );

    return videos
      .map((video, index) => {
        const searchableText = `${video.title} ${video.description} ${video.topic}`.toLowerCase();
        const isPhysics = searchableText.includes('physics');
        const isMathematics = searchableText.includes('mathematics') || searchableText.includes('math');
        const followsHistory = watchedTopics.has(video.topic.toLowerCase());
        const wasWatched = progress.completedVideos.includes(video.id) || video.id === progress.lastWatchedVideoId;

        return {
          video,
          index,
          score: (isPhysics ? 100 : 0) + (isMathematics ? 90 : 0) + (followsHistory ? 60 : 0) - (wasWatched ? 15 : 0),
        };
      })
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map(({ video }) => video);
  }, [videos, progress.completedVideos, progress.lastWatchedVideoId]);

  // Check backend health on initial mount
  useEffect(() => {
    checkBackendHealth().then(setBackendStatus);
  }, []);

  // Execute search via the backend service
  const executeSearch = useCallback(async (queryToSearch: string) => {
    if (!queryToSearch.trim()) return;

    setIsLoading(true);
    setApiError(null);

    const { results, error } = await searchYouTube(queryToSearch.trim());
    setVideos(results);
    setApiError(error);
    setIsLoading(false);
  }, []);

  // Run search when activeQuery changes
  useEffect(() => {
    executeSearch(activeQuery);
  }, [activeQuery, executeSearch]);

  // Synchronize when URL params change externally (e.g. back/forward navigation or clicking topic card)
  useEffect(() => {
    const q = searchParams.get('q') || searchParams.get('search') || '';
    const topic = searchParams.get('topic') || '';

    if (q && q !== activeQuery) {
      setInputValue(q);
      setActiveQuery(q);
      setSelectedTopic('All');
    } else if (topic && topic !== activeQuery) {
      setInputValue(topic);
      setActiveQuery(topic);
      setSelectedTopic(topic);
    }
  }, [searchParams, activeQuery]);

  // Handle search form submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    setActiveQuery(trimmed);
    setSelectedTopic('All');
    setSearchParams({ q: trimmed });
  };

  // Handle topic pill selection
  const handleTopicClick = (topic: string) => {
    setSelectedTopic(topic);
    if (topic === 'All') {
      // Return to generic educational search
      const fallbackQuery = 'Engineering and Science Lectures';
      setInputValue('');
      setActiveQuery(fallbackQuery);
      setSearchParams({});
    } else {
      setInputValue(topic);
      setActiveQuery(topic);
      setSearchParams({ q: topic, topic });
    }
  };

  const handleClearSearch = () => {
    setInputValue('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Anti-Doomscrolling Guarantee */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Educational Content
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Deliberate learning lectures powered by YouTube Data API. Zero shorts, clickbait, or endless algorithms.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-subtle self-start md:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Finite catalog ({videos.length} results) · No infinite scroll</span>
        </div>
      </div>

      {/* Fallback / Configuration Notification Banner */}
      {apiError?.useMockFallback && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-200/90 text-amber-900 text-xs sm:text-sm">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-amber-950">
              {apiError.code === 'quota_exceeded'
                ? 'YouTube API quota temporarily reached'
                : apiError.code === 'network_error'
                  ? 'Video service is unavailable'
                  : 'YouTube API is not configured'}
            </p>
            <p className="text-amber-800 mt-0.5">
              {apiError.code === 'quota_exceeded'
                ? 'Showing demo learning resources. Video search will be restored once the quota resets.'
                : apiError.code === 'network_error'
                  ? apiError.message
                  : 'Showing demo learning resources. Add your YOUTUBE_API_KEY in server/.env to search live YouTube videos.'}
            </p>
          </div>
        </div>
      )}

      {/* Hard Error Banner (e.g. backend error without fallback) */}
      {apiError && !apiError.useMockFallback && (
        <div className="flex items-start justify-between gap-3 p-4 bg-rose-50 rounded-2xl border border-rose-200/90 text-rose-900 text-xs sm:text-sm">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-950">Unable to load videos</p>
              <p className="text-rose-800 mt-0.5">{apiError.message}</p>
            </div>
          </div>
          <button
            onClick={() => executeSearch(activeQuery)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shrink-0 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Search Bar Form */}
      <form onSubmit={handleSearchSubmit} className="relative flex items-center bg-white rounded-2xl border border-slate-200/90 shadow-subtle p-2">
        <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search educational content (e.g. Control Systems, Laplace Transform)..."
          className="w-full px-3 py-2 text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
        />
        {inputValue && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 mr-2"
            aria-label="Clear search input"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center gap-1.5 shrink-0"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Searching...</span>
            </>
          ) : (
            <span>Search</span>
          )}
        </button>
      </form>

      {/* Topic Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
        <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
        {TOPIC_FILTERS.map((topic) => {
          const isSelected = selectedTopic.toLowerCase() === topic.toLowerCase();
          return (
            <button
              key={topic}
              type="button"
              onClick={() => handleTopicClick(topic)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {topic}
            </button>
          );
        })}
      </div>

      {/* Results Header / Divider */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-200">
        <div className="text-xs sm:text-sm font-bold text-slate-700">
          {isLoading ? (
            <span className="flex items-center gap-2 text-emerald-700">
              <Sparkles className="w-4 h-4 animate-pulse text-emerald-600" />
              Searching YouTube for &quot;{activeQuery}&quot;...
            </span>
          ) : (
            <span>
              {videos.length} {videos.length === 1 ? 'result' : 'results'} for{' '}
              <span className="text-slate-900 font-extrabold">&quot;{activeQuery}&quot;</span>
            </span>
          )}
        </div>

        {backendStatus?.youtubeConfigured && (
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            YouTube API Active
          </span>
        )}
      </div>

      {/* Video Grid or Skeletons or Empty State */}
      {isLoading ? (
        <SkeletonCardGrid count={6} />
      ) : videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {recommendedVideos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 shadow-subtle">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No learning resources found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try searching for another topic such as &quot;Control Systems&quot;, &quot;Laplace Transform&quot;, or &quot;Linear Algebra&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setInputValue('Control Systems');
              setActiveQuery('Control Systems');
              setSelectedTopic('Control Systems');
              setSearchParams({ q: 'Control Systems' });
            }}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
          >
            Search Popular Topics
          </button>
        </div>
      )}

      {/* Footer anti-scroll deliberate reminder */}
      {!isLoading && videos.length > 0 && (
        <div className="text-center py-6 text-xs text-slate-400 font-medium">
          You have reached the end of the search results for &quot;{activeQuery}&quot;. No endless feeds.
        </div>
      )}
    </div>
  );
};
