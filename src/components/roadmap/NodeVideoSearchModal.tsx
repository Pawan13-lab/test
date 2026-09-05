import React, { useState } from 'react';
import { Search, Plus, Check, Clock, Sparkles, RefreshCw, X } from 'lucide-react';
import { Modal } from '../common/Modal';
import { searchYouTube } from '../../services/api';
import { YouTubeVideoResult, RoadmapNode } from '../../types';

interface NodeVideoSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  node: RoadmapNode | null;
  onAddVideo: (video: YouTubeVideoResult) => void;
}

export const NodeVideoSearchModal: React.FC<NodeVideoSearchModalProps> = ({
  isOpen,
  onClose,
  node,
  onAddVideo
}) => {
  const initialQuery = node ? `${node.title} explained` : '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [results, setResults] = useState<YouTubeVideoResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Sync initial query when modal opens for a node
  React.useEffect(() => {
    if (isOpen && node) {
      const q = `${node.title} tutorial lecture`;
      setSearchQuery(q);
      handleSearch(q);
    } else {
      setResults([]);
      setHasSearched(false);
    }
  }, [isOpen, node]);

  const handleSearch = async (queryToSearch: string) => {
    const q = queryToSearch.trim();
    if (!q) return;

    setIsLoading(true);
    setHasSearched(true);
    const { results } = await searchYouTube(q);
    setResults(results);
    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  if (!node) return null;

  const attachedVideoIds = new Set((node.videos || []).map(v => v.id));
  if (node.videoId) attachedVideoIds.add(node.videoId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Attach Videos to "${node.title}"`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        <p className="text-xs text-slate-500">
          Search educational lectures on YouTube. Selected videos will be directly linked as lessons in this module.
        </p>

        {/* Search Input Form */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search YouTube for lectures (e.g. Laplace Transform MIT)..."
              className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !searchQuery.trim()}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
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

        {/* Results Container */}
        <div className="max-h-[380px] overflow-y-auto space-y-2.5 pr-1 pt-1">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-xs font-medium">Searching YouTube...</span>
            </div>
          ) : results.length > 0 ? (
            results.map((video) => {
              const isAttached = attachedVideoIds.has(video.id);

              return (
                <div
                  key={video.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 transition-all shadow-subtle"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative w-24 sm:w-28 aspect-video rounded-lg overflow-hidden bg-slate-900 shrink-0">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-slate-900/80 text-[10px] font-mono text-white flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {video.duration}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {video.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        {video.channel}
                      </p>
                      <p className="text-[11px] text-slate-600 line-clamp-1 mt-1">
                        {video.description}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      disabled={isAttached}
                      onClick={() => onAddVideo(video)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        isAttached
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm active:scale-95'
                      }`}
                    >
                      {isAttached ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>Attached</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Node</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          ) : hasSearched ? (
            <div className="py-12 text-center text-slate-400">
              <Search className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-xs font-semibold text-slate-700">No videos found</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Try a different search query for this topic.
              </p>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400">
              <Sparkles className="w-8 h-8 mx-auto mb-2 text-emerald-500/60" />
              <p className="text-xs font-semibold text-slate-700">Search for educational videos</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Type above or click search to find recommended lectures.
              </p>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
};
