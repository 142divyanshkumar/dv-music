import React from 'react';
import { Heart, ListPlus, Pause, Play, Trash2 } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import type { Track } from '../../types/music';
import { formatDuration } from '../../utils/format';
import { EqualizerBars } from '../ui/EqualizerBars';

interface SongRowProps {
  track: Track;
  queue?: Track[];
  index?: number;
  showRank?: boolean;
  subtitle?: string;
  onAddToPlaylist?: (track: Track) => void;
  onRemove?: (track: Track) => void;
}

export const SongRow: React.FC<SongRowProps> = ({
  track,
  queue,
  index,
  showRank = false,
  subtitle,
  onAddToPlaylist,
  onRemove,
}) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const { isFavourite, toggleFavourite } = useLibrary();

  const active = currentTrack?.id === track.id;
  const fav = isFavourite(track.id);

  const handlePlay = () => {
    if (active) {
      togglePlay();
    } else {
      playTrack(track, queue);
    }
  };

  return (
    <div
      className={`group flex items-center gap-3 rounded-2xl p-2 pr-2.5 transition ${
        active ? 'bg-purple-600/15' : 'hover:bg-white/[0.04]'
      }`}
    >
      {showRank && typeof index === 'number' && (
        <span
          className={`w-5 text-center font-display text-sm font-bold ${
            index < 3 ? 'text-[#C084FC]' : 'text-[#6B7280]'
          }`}
        >
          {index + 1}
        </span>
      )}

      <button
        type="button"
        onClick={handlePlay}
        aria-label={active && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10"
      >
        <img src={track.coverUrl} alt={track.title} className="h-full w-full object-cover" />
        <div
          className={`absolute inset-0 flex items-center justify-center bg-black/45 transition ${
            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {active && isPlaying ? (
            <Pause className="h-4 w-4 fill-white text-white" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
          )}
        </div>
      </button>

      <button type="button" onClick={handlePlay} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <p
            className={`truncate text-sm font-semibold ${
              active ? 'text-[#C084FC]' : 'text-[#F8F7FC]'
            }`}
          >
            {track.title}
          </p>
          {active && <EqualizerBars active={isPlaying} />}
        </div>
        <p className="truncate text-xs text-[#9CA3AF]">
          {subtitle ?? `${track.artistName} • ${track.albumTitle}`}
        </p>
      </button>

      <div className="flex items-center gap-0.5">
        <span className="mr-1.5 hidden text-xs tabular-nums text-[#6B7280] sm:inline">
          {formatDuration(track.duration)}
        </span>
        <button
          type="button"
          onClick={() => toggleFavourite(track.id)}
          aria-label={fav ? `Remove ${track.title} from favourites` : `Add ${track.title} to favourites`}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/5 ${
            fav ? 'text-[#A855F7]' : 'text-[#6B7280] hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${fav ? 'fill-[#A855F7]' : ''}`} />
        </button>

        {onAddToPlaylist && (
          <button
            type="button"
            onClick={() => onAddToPlaylist(track)}
            aria-label={`Add ${track.title} to playlist`}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-white/5 hover:text-white"
          >
            <ListPlus className="h-4 w-4" />
          </button>
        )}

        {onRemove && (
          <button
            type="button"
            onClick={() => onRemove(track)}
            aria-label={`Remove ${track.title}`}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-rose-500/10 hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
