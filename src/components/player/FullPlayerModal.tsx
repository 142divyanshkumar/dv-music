import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  ListMusic,
  ListPlus,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { formatDuration } from '../../utils/format';
import { AddToPlaylistSheet } from '../music/AddToPlaylistSheet';
import { EqualizerBars } from '../ui/EqualizerBars';

export const FullPlayerModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentTrack,
    queue,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    isPlayerOpen,
    playTrack,
    togglePlay,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    closePlayer,
  } = usePlayer();
  const { isFavourite, toggleFavourite } = useLibrary();

  const [showQueue, setShowQueue] = useState(false);
  const [playlistTarget, setPlaylistTarget] = useState(false);

  if (!isPlayerOpen || !currentTrack) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const volPct = (isMuted ? 0 : volume) * 100;
  const fav = isFavourite(currentTrack.id);

  const openArtist = () => {
    closePlayer();
    navigate(`/artist/${currentTrack.artistId}`);
  };

  const openAlbum = () => {
    closePlayer();
    navigate(`/album/${currentTrack.albumId}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Music Player"
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-[#07060D]"
    >
      {/* Dynamic blurred artwork backdrop */}
      <div
        className="pointer-events-none absolute inset-0 scale-125 bg-cover bg-center opacity-25 blur-3xl"
        style={{ backgroundImage: `url(${currentTrack.coverUrl})` }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07060D]/70 via-[#0E0920]/85 to-[#07060D]" />

      <div className="relative mx-auto flex h-full w-full max-w-lg flex-col justify-between px-6 pb-[calc(1.5rem+var(--safe-bottom))] pt-[calc(1rem+var(--safe-top))]">
        {/* Header */}
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={closePlayer}
            aria-label="Minimize player"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-white transition hover:bg-white/10"
          >
            <ChevronDown className="h-5 w-5" />
          </button>

          <button type="button" onClick={openAlbum} className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
              Now Playing
            </p>
            <p className="max-w-[180px] truncate text-xs font-medium text-[#E5E7EB]">
              {currentTrack.albumTitle}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setShowQueue((s) => !s)}
            aria-label={showQueue ? 'Show artwork' : 'Show queue'}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
              showQueue ? 'bg-purple-600/30 text-[#C084FC]' : 'bg-white/[0.06] text-white hover:bg-white/10'
            }`}
          >
            <ListMusic className="h-5 w-5" />
          </button>
        </header>

        {/* Center: Artwork OR Queue */}
        <div className="my-4 flex flex-1 items-center justify-center overflow-hidden">
          {showQueue ? (
            <div className="h-full w-full space-y-2 overflow-y-auto rounded-3xl border border-white/10 bg-[#0F0B1B]/75 p-3 backdrop-blur-md no-scrollbar">
              <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-widest text-[#9CA3AF]">
                Up Next ({queue.length})
              </p>
              {queue.map((t) => {
                const active = t.id === currentTrack.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => playTrack(t, queue)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${
                      active ? 'bg-purple-600/25' : 'hover:bg-white/5'
                    }`}
                  >
                    <img src={t.coverUrl} alt={t.title} className="h-11 w-11 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${active ? 'text-[#C084FC]' : 'text-white'}`}>
                        {t.title}
                      </p>
                      <p className="truncate text-xs text-[#9CA3AF]">{t.artistName}</p>
                    </div>
                    {active && <EqualizerBars active={isPlaying} />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="relative flex w-full max-w-[320px] flex-col items-center">
              <div
                className={`relative aspect-square w-full overflow-hidden rounded-[2rem] shadow-[0_28px_70px_-14px_rgba(124,58,237,0.5)] ring-1 ring-white/15 transition-transform duration-500 ${
                  isPlaying ? 'scale-100' : 'scale-[0.93]'
                }`}
              >
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-4 text-[11px] font-medium tracking-wide text-[#9CA3AF]">
                {currentTrack.categoryName} • {currentTrack.mood} • {currentTrack.bpm} BPM
              </p>
            </div>
          )}
        </div>

        {/* Bottom controls */}
        <div className="space-y-5">
          {/* Song info + favourite/playlist */}
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="truncate font-display text-2xl font-bold tracking-tight text-white">
                {currentTrack.title}
              </h2>
              <button
                type="button"
                onClick={openArtist}
                className="truncate text-sm font-medium text-[#C084FC] hover:underline"
              >
                {currentTrack.artistName}
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleFavourite(currentTrack.id)}
                aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] transition hover:bg-white/10 ${
                  fav ? 'text-[#A855F7]' : 'text-[#E5E7EB]'
                }`}
              >
                <Heart className={`h-5 w-5 ${fav ? 'fill-[#A855F7]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setPlaylistTarget(true)}
                aria-label="Add to playlist"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-[#E5E7EB] transition hover:bg-white/10"
              >
                <ListPlus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Seek bar */}
          <div className="space-y-1.5">
            <input
              type="range"
              aria-label="Audio progress"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => seek(Number(e.target.value))}
              className="dv-slider w-full"
              style={{
                background: `linear-gradient(to right, #A855F7 ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                borderRadius: '999px',
                height: '4px',
              }}
            />
            <div className="flex justify-between text-xs tabular-nums text-[#9CA3AF]">
              <span>{formatDuration(currentTime)}</span>
              <span>{formatDuration(duration)}</span>
            </div>
          </div>

          {/* Primary playback transport */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Toggle shuffle"
              className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                shuffle ? 'bg-purple-600/25 text-[#C084FC]' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              <Shuffle className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={playPrevious}
              aria-label="Previous track"
              className="flex h-12 w-12 items-center justify-center rounded-full text-white transition hover:bg-white/10 active:scale-95"
            >
              <SkipBack className="h-7 w-7 fill-white" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="dv-btn-primary flex h-16 w-16 items-center justify-center rounded-full"
            >
              {isPlaying ? (
                <Pause className="h-7 w-7 fill-white text-white" />
              ) : (
                <Play className="ml-1 h-7 w-7 fill-white text-white" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Next track"
              className="flex h-12 w-12 items-center justify-center rounded-full text-white transition hover:bg-white/10 active:scale-95"
            >
              <SkipForward className="h-7 w-7 fill-white" />
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat mode: ${repeat}`}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                repeat !== 'off' ? 'bg-purple-600/25 text-[#C084FC]' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {repeat === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
            </button>
          </div>

          {/* Volume control */}
          <div className="flex items-center gap-3 px-1">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="text-[#9CA3AF] transition hover:text-white"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="dv-slider w-full"
              style={{
                background: `linear-gradient(to right, #C084FC ${volPct}%, rgba(255,255,255,0.14) ${volPct}%)`,
                borderRadius: '999px',
                height: '4px',
              }}
            />
            <span className="w-8 text-right text-[11px] tabular-nums text-[#9CA3AF]">
              {Math.round(volPct)}%
            </span>
          </div>
        </div>
      </div>

      {playlistTarget && (
        <AddToPlaylistSheet track={currentTrack} onClose={() => setPlaylistTarget(false)} />
      )}
    </div>
  );
};
