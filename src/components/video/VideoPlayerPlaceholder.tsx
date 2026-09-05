import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, RotateCcw, Sparkles } from 'lucide-react';
import { Video } from '../../types';

interface VideoPlayerPlaceholderProps {
  video: Video;
  onEnded?: () => void;
}

export const VideoPlayerPlaceholder: React.FC<VideoPlayerPlaceholderProps> = ({
  video,
  onEnded
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  // Playback timer simulation (no autoplay!)
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= video.durationSeconds) {
            setIsPlaying(false);
            if (onEnded) onEnded();
            return video.durationSeconds;
          }
          return prev + 1 * playbackSpeed;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, video.durationSeconds, onEnded]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min(100, (currentTime / video.durationSeconds) * 100);

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetPercent = parseFloat(e.target.value);
    setCurrentTime((targetPercent / 100) * video.durationSeconds);
  };

  const resetPlay = () => {
    setCurrentTime(0);
    setIsPlaying(false);
  };

  return (
    <div className="relative aspect-video w-full bg-slate-950 rounded-2xl overflow-hidden shadow-card border border-slate-800 flex flex-col justify-between group">
      {/* Background artwork / poster */}
      <div className="absolute inset-0">
        <img
          src={video.thumbnail}
          alt={video.title}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            isPlaying ? 'opacity-30' : 'opacity-40'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/40" />
      </div>

      {/* Top Banner: Distraction-free badge */}
      <div className="relative z-10 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-xs font-medium text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Distraction-Free Classroom</span>
        </div>

        <div className="text-xs font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-md border border-slate-800">
          {video.topic}
        </div>
      </div>

      {/* Center Large Play / Pause Indicator */}
      <div className="relative z-10 flex flex-col items-center justify-center pointer-events-none">
        {!isPlaying ? (
          <button
            onClick={togglePlay}
            className="pointer-events-auto w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-elevated transition-transform hover:scale-105 active:scale-95"
            aria-label="Play video"
          >
            <Play className="w-8 h-8 fill-current ml-1" />
          </button>
        ) : (
          <div className="text-white/80 font-mono text-xs tracking-widest uppercase bg-slate-900/60 px-3 py-1.5 rounded-full backdrop-blur-sm">
            Focus Session Active
          </div>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <div className="relative z-10 p-4 bg-gradient-to-t from-slate-950 to-transparent">
        {/* Scrubber */}
        <div className="relative flex items-center mb-3">
          <input
            type="range"
            min="0"
            max="100"
            value={progressPercent}
            onChange={handleScrub}
            aria-label="Seek video"
            className="w-full h-1.5 bg-slate-700/80 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button
              onClick={resetPlay}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              title="Replay from start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="font-mono text-slate-300 select-none">
              <span>{formatTime(currentTime)}</span>
              <span className="text-slate-500 mx-1">/</span>
              <span>{video.duration}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Playback speed selector */}
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              aria-label="Playback speed"
              className="bg-slate-900/80 text-slate-300 font-mono text-xs border border-slate-700/60 rounded px-1.5 py-0.5 focus:outline-none cursor-pointer hover:bg-slate-800"
            >
              <option value="0.75">0.75x</option>
              <option value="1">1.0x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="2">2.0x</option>
            </select>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-slate-300"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-slate-300"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
