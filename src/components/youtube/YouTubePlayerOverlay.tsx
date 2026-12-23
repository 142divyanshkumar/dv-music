import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Heart,
  Maximize2,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { YouTubeIcon } from '../ui/YouTubeIcon';
import { useYouTube } from '../../context/YouTubeContext';
import { formatDuration, formatListeners } from '../../utils/format';

/**
 * Visible, YouTube ToS & Google Play compliant embedded player.
 * Keeps the official iframe visible in both expanded and mini PiP modes.
 */
export const YouTubePlayerOverlay: React.FC = () => {
  const {
    currentVideo,
    queue,
    isExpanded,
    playVideo,
    playNext,
    playPrevious,
    expandPlayer,
    minimizePlayer,
    closePlayer,
    isLikedVideo,
    toggleLikeVideo,
  } = useYouTube();

  const [pausedByLocal, setPausedByLocal] = useState(false);

  useEffect(() => {
    const handlePauseYouTube = () => {
      setPausedByLocal(true);
    };
    window.addEventListener('dv-music:pause-youtube', handlePauseYouTube);
    return () => window.removeEventListener('dv-music:pause-youtube', handlePauseYouTube);
  }, []);

  useEffect(() => {
    if (currentVideo) {
      setPausedByLocal(false);
    }
  }, [currentVideo]);

  if (!currentVideo || pausedByLocal) return null;

  const liked = isLikedVideo(currentVideo.videoId);
  const embedUrl = `https://www.youtube.com/embed/${currentVideo.videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${currentVideo.videoId}`;

  if (!isExpanded) {
    // Compliant visible floating mini video dock
    return (
      <div className="fixed bottom-[calc(76px+var(--safe-bottom))] right-3 z-50 w-[236px] overflow-hidden rounded-2xl border border-white/15 bg-[#110C20]/95 shadow-[0_18px_48px_rgba(0,0,0,0.8)] backdrop-blur-xl md:bottom-24 md:right-6 md:w-[272px]">
        <div className="relative aspect-video w-full bg-black">
          <iframe
            key={currentVideo.videoId}
            src={embedUrl}
            title={currentVideo.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
        <div className="flex items-center justify-between gap-2 px-2.5 py-2">
          <button
            type="button"
            onClick={expandPlayer}
            className="min-w-0 flex-1 text-left"
            aria-label="Expand YouTube player"
          >
            <p className="truncate text-[11px] font-semibold text-white">{currentVideo.title}</p>
            <p className="truncate text-[10px] text-[#C084FC]">{currentVideo.channelTitle}</p>
          </button>
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={expandPlayer}
              aria-label="Expand video"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#D1D5DB] hover:bg-white/10"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={closePlayer}
              aria-label="Close YouTube player"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#D1D5DB] hover:bg-rose-500/20 hover:text-rose-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="YouTube Music Player"
      className="fixed inset-0 z-[75] flex flex-col overflow-y-auto bg-[#07060D] text-[#F8F7FC]"
    >
      <div className="dv-ambient-bg mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 pb-[calc(2rem+var(--safe-bottom))] pt-[calc(1rem+var(--safe-top))]">
        {/* Header */}
        <header className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={minimizePlayer}
            aria-label="Minimize YouTube player"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-white hover:bg-white/10"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C084FC]">
            <YouTubeIcon className="h-4 w-4 text-rose-400" />
            <span>YouTube Stream</span>
          </div>
          <button
            type="button"
            onClick={closePlayer}
            aria-label="Close YouTube player"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-white hover:bg-rose-500/20 hover:text-rose-300"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Official visible YouTube iframe */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-black shadow-[0_24px_60px_-15px_rgba(124,58,237,0.45)]">
          <div className="relative aspect-video w-full">
            <iframe
              key={currentVideo.videoId}
              src={embedUrl}
              title={currentVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>

        {/* Info & actions */}
        <div className="mt-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold leading-snug text-white">
                {currentVideo.title}
              </h2>
              <p className="mt-1 text-sm text-[#C084FC]">{currentVideo.channelTitle}</p>
              {(currentVideo.viewCount || currentVideo.durationSec) && (
                <p className="mt-1 text-xs text-[#9CA3AF]">
                  {currentVideo.viewCount ? `${formatListeners(currentVideo.viewCount)} views` : ''}
                  {currentVideo.viewCount && currentVideo.durationSec ? ' • ' : ''}
                  {currentVideo.durationSec ? formatDuration(currentVideo.durationSec) : ''}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => toggleLikeVideo(currentVideo)}
              aria-label={liked ? 'Remove from liked YouTube songs' : 'Like YouTube song'}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] transition hover:bg-white/10 ${
                liked ? 'text-[#A855F7]' : 'text-[#E5E7EB]'
              }`}
            >
              <Heart className={`h-5 w-5 ${liked ? 'fill-[#A855F7]' : ''}`} />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={queue.length < 2}
                onClick={playPrevious}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/12 disabled:opacity-40"
              >
                <SkipBack className="h-4 w-4" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={queue.length < 2}
                onClick={playNext}
                className="dv-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold disabled:opacity-40"
              >
                <span>Next</span>
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#E5E7EB] hover:bg-white/10"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <p className="rounded-2xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#9CA3AF]">
            Played via the official YouTube embedded player. Keep the player visible while streaming in accordance with YouTube policies.
          </p>
        </div>

        {/* Queue list */}
        {queue.length > 1 && (
          <section className="mt-6 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
              Up Next ({queue.length})
            </h3>
            <div className="space-y-1.5">
              {queue.map((item) => {
                const active = item.videoId === currentVideo.videoId;
                return (
                  <button
                    key={item.videoId}
                    type="button"
                    onClick={() => playVideo(item, queue)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${
                      active ? 'bg-purple-600/25' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="h-12 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-xs font-semibold ${active ? 'text-[#C084FC]' : 'text-white'}`}>
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-[#9CA3AF]">{item.channelTitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
