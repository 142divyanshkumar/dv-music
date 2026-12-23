import React from 'react';
import { Heart, Pause, Play, SkipForward } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';

export const MiniPlayer: React.FC = () => {
  const { currentTrack, isPlaying, currentTime, duration, togglePlay, playNext, openPlayer } =
    usePlayer();
  const { isFavourite, toggleFavourite } = useLibrary();

  if (!currentTrack) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const fav = isFavourite(currentTrack.id);

  return (
    <div className="fixed bottom-[calc(68px+var(--safe-bottom))] left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 md:bottom-4 md:left-auto md:right-6 md:translate-x-0 md:max-w-sm">
      <div className="dv-glass relative overflow-hidden rounded-2xl p-2 pr-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
        {/* Progress bar at top edge */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openPlayer}
            className="flex min-w-0 flex-1 items-center gap-3 text-left"
            aria-label="Open full music player"
          >
            <img
              src={currentTrack.coverUrl}
              alt={currentTrack.title}
              className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-white/10"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{currentTrack.title}</p>
              <p className="truncate text-xs text-[#9CA3AF]">{currentTrack.artistName}</p>
            </div>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => toggleFavourite(currentTrack.id)}
              aria-label={fav ? 'Unlike current song' : 'Like current song'}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/5 ${
                fav ? 'text-[#C084FC]' : 'text-[#9CA3AF]'
              }`}
            >
              <Heart className={`h-4 w-4 ${fav ? 'fill-[#C084FC]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F7FC] text-[#07060D] transition active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Next song"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#F8F7FC] transition hover:bg-white/5 active:scale-95"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
