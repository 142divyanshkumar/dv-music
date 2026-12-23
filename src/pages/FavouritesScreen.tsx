import React, { useState } from 'react';
import { Heart, Play, Shuffle } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

export const FavouritesScreen: React.FC = () => {
  const { favouriteIds } = useLibrary();
  const { playTrack, shuffle, toggleShuffle } = usePlayer();
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);

  const tracks = favouriteIds
    .map((id) => catalogService.getTrackById(id))
    .filter((t): t is Track => Boolean(t));

  return (
    <div className="animate-dv-enter space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#6D28D9] via-[#3B0764] to-[#0D0819] p-6 ring-1 ring-white/10">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 shadow-xl backdrop-blur-md">
            <Heart className="h-8 w-8 fill-white text-white" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E9D5FF]">
              Collection
            </p>
            <h1 className="font-display text-3xl font-bold text-white">Favourite Songs</h1>
            <p className="text-xs text-white/75">
              {tracks.length} liked {tracks.length === 1 ? 'track' : 'tracks'}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => tracks[0] && playTrack(tracks[0], tracks)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0B0816] disabled:opacity-45"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Play All</span>
          </button>
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => {
              if (!shuffle) toggleShuffle();
              if (tracks.length > 0) {
                playTrack(tracks[Math.floor(Math.random() * tracks.length)], tracks);
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-45"
          >
            <Shuffle className="h-4 w-4" />
            <span>Shuffle</span>
          </button>
        </div>
      </header>

      {tracks.length === 0 ? (
        <div className="dv-surface rounded-3xl px-6 py-14 text-center">
          <Heart className="mx-auto mb-3 h-9 w-9 text-[#6B7280]" />
          <p className="font-display text-base font-semibold text-white">No favourite songs yet</p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Tap the heart icon on any track to save it here.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {tracks.map((track) => (
            <SongRow
              key={track.id}
              track={track}
              queue={tracks}
              onAddToPlaylist={setPlaylistTrack}
            />
          ))}
        </div>
      )}

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
