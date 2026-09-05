import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Clock, BookOpen } from 'lucide-react';
import { Video, YouTubeVideoResult } from '../../types';
import { useLearning } from '../../context/LearningContext';

interface VideoCardProps {
  video: Video | YouTubeVideoResult;
  showTopicBadge?: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, showTopicBadge = true }) => {
  const navigate = useNavigate();
  const { bookmarkedVideoIds, toggleBookmarkVideo } = useLearning();
  const isBookmarked = bookmarkedVideoIds.includes(video.id);

  const handleWatch = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/video/${video.id}`);
  };

  const handleToggleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmarkVideo(video.id);
  };

  return (
    <div
      onClick={handleWatch}
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-subtle hover:shadow-card transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300 opacity-90 group-hover:opacity-100"
          loading="lazy"
        />
        {/* Subtle dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />

        {/* Duration badge */}
        <div className="absolute bottom-2.5 right-2.5 bg-slate-900/85 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-xs font-mono font-medium flex items-center gap-1 shadow-sm">
          <Clock className="w-3 h-3 text-slate-300" />
          {video.duration}
        </div>

        {/* Topic Badge */}
        {showTopicBadge && (
          <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-sm text-slate-800 px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-sm border border-white/50 flex items-center gap-1">
            <BookOpen className="w-3 h-3 text-emerald-600" />
            {video.topic}
          </div>
        )}

        {/* Centered Play overlay on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/20 backdrop-blur-[2px]">
          <div className="w-12 h-12 rounded-full bg-white/95 text-emerald-600 flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-transform">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
          {video.title}
        </h3>

        <div className="mt-2 text-xs text-slate-500 font-medium flex items-center gap-1.5">
          <span>{video.channel}</span>
          <span>•</span>
          <span className="text-slate-400">Educational Module</span>
        </div>

        <p className="mt-2 text-xs text-slate-600 line-clamp-2 flex-1">
          {video.description}
        </p>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
          <button
            type="button"
            onClick={handleWatch}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60 transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Watch
          </button>

          <button
            type="button"
            onClick={handleToggleBookmark}
            title={isBookmarked ? 'In your roadmap' : 'Add to roadmap'}
            className={`flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              isBookmarked
                ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {isBookmarked ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Add to Map</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
