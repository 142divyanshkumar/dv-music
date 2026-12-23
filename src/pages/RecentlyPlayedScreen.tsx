import React, { useState } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { formatRelativeTime } from '../utils/format';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

export const RecentlyPlayedScreen: React.FC = () => {
  const { recentlyPlayed, clearRecentlyPlayed } = useLibrary();
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);

  const items = recentlyPlayed
    .map((entry) => ({
      entry,
      track: catalogService.getTrackById(entry.trackId),
    }))
    .filter((x): x is { entry: typeof x.entry; track: Track } => Boolean(x.track));

  const queue = items.map((x) => x.track);

  return (
    <div className="animate-dv-enter space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Recently Played</h1>
          <p className="mt-0.5 text-xs text-[#9CA3AF]">
            Your latest listening activity on DV MUSIC
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearRecentlyPlayed}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#D1D5DB] hover:bg-rose-500/15 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        )}
      </header>

      {items.length === 0 ? (
        <div className="dv-surface rounded-3xl px-6 py-14 text-center">
          <Clock className="mx-auto mb-3 h-9 w-9 text-[#6B7280]" />
          <p className="font-display text-base font-semibold text-white">Nothing played yet</p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Start listening to any track and it will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {items.map(({ entry, track }) => (
            <SongRow
              key={`${track.id}-${entry.playedAt}`}
              track={track}
              queue={queue}
              subtitle={`${track.artistName} • ${formatRelativeTime(entry.playedAt)}`}
              onAddToPlaylist={setPlaylistTrack}
            />
          ))}
        </div>
      )}

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
