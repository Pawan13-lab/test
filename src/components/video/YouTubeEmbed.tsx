import React, { useState } from 'react';
import { Sparkles, ExternalLink } from 'lucide-react';

interface YouTubeEmbedProps {
  videoId: string;
  title: string;
}

/**
 * Privacy-first YouTube iframe embed component.
 *
 * Anti-doomscrolling parameters applied:
 *  - youtube-nocookie.com    : Enhanced privacy — no tracking cookies on load
 *  - autoplay=0              : Never autoplays
 *  - rel=0                   : No related video rabbit hole at end
 *  - modestbranding=1        : Minimal YouTube logo branding
 *  - iv_load_policy=3        : Annotations hidden
 *  - disablekb=0             : Keyboard navigation allowed (accessibility)
 */
export const YouTubeEmbed: React.FC<YouTubeEmbedProps> = ({ videoId, title }) => {
  const [loaded, setLoaded] = useState(false);

  const embedUrl =
    `https://www.youtube-nocookie.com/embed/${videoId}` +
    `?autoplay=0&rel=0&modestbranding=1&iv_load_policy=3&origin=${encodeURIComponent(window.location.origin)}`;

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-card">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-slate-950 to-transparent pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-xs font-medium text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Distraction-Free Classroom · No Autoplay</span>
        </div>

        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          title="Open on YouTube"
        >
          <ExternalLink className="w-3 h-3" />
          <span>YouTube</span>
        </a>
      </div>

      {/* Loading shimmer overlay */}
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full border-4 border-emerald-500/30 border-t-emerald-500 animate-spin" />
            <span className="text-xs text-slate-400 font-medium">Loading video...</span>
          </div>
        </div>
      )}

      {/* Aspect-ratio container */}
      <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
        <iframe
          src={embedUrl}
          title={title}
          frameBorder="0"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 w-full h-full"
          style={{ border: 'none' }}
        />
      </div>
    </div>
  );
};
