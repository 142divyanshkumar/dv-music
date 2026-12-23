import React, { useMemo, useState } from 'react';
import { Flame, Play, Shuffle } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { formatListeners } from '../utils/format';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

export const TrendingScreen: React.FC = () => {
  const { playTrack, toggleShuffle, shuffle } = usePlayer();
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);

  const categories = catalogService.getAllCategories();
  const allTrending = useMemo(() => catalogService.getTrendingTracks(), []);

  const filtered = useMemo(() => {
    if (selectedCat === 'all') return allTrending;
    return allTrending.filter((t) => t.categoryId === selectedCat);
  }, [allTrending, selectedCat]);

  return (
    <div className="animate-dv-enter space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5B21B6] via-[#2E1065] to-[#0D0819] p-6 ring-1 ring-white/10">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E9D5FF]">
          <Flame className="h-4 w-4" />
          <span>DV Global Charts</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
          Trending Music
        </h1>
        <p className="mt-1 text-sm text-white/75">
          Most played tracks across DV MUSIC this week.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => filtered[0] && playTrack(filtered[0], filtered)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0B0816] transition active:scale-95 disabled:opacity-45"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Play Chart</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!shuffle) toggleShuffle();
              if (filtered.length > 0) {
                const rand = filtered[Math.floor(Math.random() * filtered.length)];
                playTrack(rand, filtered);
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
          >
            <Shuffle className="h-4 w-4" />
            <span>Shuffle</span>
          </button>
        </div>
      </header>

      {/* Category filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCat === 'all'
              ? 'bg-[#9333EA] text-white'
              : 'bg-white/[0.06] text-[#9CA3AF] hover:text-white'
          }`}
        >
          All Genres
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCat === cat.id
                ? 'bg-[#9333EA] text-white'
                : 'bg-white/[0.06] text-[#9CA3AF] hover:text-white'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Chart List */}
      <div className="space-y-1">
        {filtered.map((track, idx) => (
          <SongRow
            key={track.id}
            track={track}
            queue={filtered}
            index={idx}
            showRank
            subtitle={`${track.artistName} • ${formatListeners(track.playCount)} plays`}
            onAddToPlaylist={setPlaylistTrack}
          />
        ))}
      </div>

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
