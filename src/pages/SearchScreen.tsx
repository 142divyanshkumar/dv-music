import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { YouTubeIcon } from '../components/ui/YouTubeIcon';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

const SUGGESTIONS = ['Midnight', 'Lo-Fi', 'Synthwave', 'Dev Verma', 'Aria', 'Focus', 'Ambient'];

export const SearchScreen: React.FC = () => {
  const [query, setQuery] = useState('');
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);

  const categories = catalogService.getAllCategories();
  const results = useMemo(() => catalogService.search(query), [query]);
  const hasQuery = query.trim().length > 0;
  const totalHits =
    results.tracks.length +
    results.artists.length +
    results.albums.length +
    results.categories.length;

  return (
    <div className="animate-dv-enter space-y-6">
      <header className="space-y-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-white">Search</h1>

        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Songs, artists, albums, or moods..."
            aria-label="Search music"
            className="w-full rounded-2xl border border-white/10 bg-[#151026] py-3.5 pl-11 pr-11 text-sm text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-[#E5E7EB]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Link
          to={hasQuery ? `/youtube?q=${encodeURIComponent(query.trim())}` : '/youtube'}
          className="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/[0.08] px-4 py-3 transition hover:bg-rose-500/[0.14]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <YouTubeIcon className="h-5 w-5 shrink-0 text-rose-400" />
            <span className="truncate text-xs font-semibold text-white">
              {hasQuery
                ? `Search "${query.trim()}" on YouTube`
                : 'Search millions of songs on YouTube'}
            </span>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#C084FC]" />
        </Link>

        {!hasQuery && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#D1D5DB] transition hover:border-[#A855F7]/50 hover:text-white"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </header>

      {!hasQuery ? (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-white">Browse Categories</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categories?id=${cat.id}`}
                style={{
                  background: `linear-gradient(135deg, ${cat.gradientFrom}, ${cat.gradientTo})`,
                }}
                className="relative h-28 overflow-hidden rounded-2xl p-4 ring-1 ring-white/10 transition hover:brightness-110"
              >
                <p className="relative z-10 font-display text-base font-bold text-white">{cat.name}</p>
                <p className="relative z-10 mt-1 max-w-[75%] text-[11px] text-white/80">{cat.tagline}</p>
                <img
                  src={cat.coverUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute -bottom-3 -right-3 h-20 w-20 rotate-12 rounded-xl object-cover shadow-xl"
                />
              </Link>
            ))}
          </div>
        </section>
      ) : totalHits === 0 ? (
        <div className="dv-surface rounded-3xl px-6 py-12 text-center">
          <Search className="mx-auto mb-3 h-8 w-8 text-[#6B7280]" />
          <p className="font-display text-base font-semibold text-white">No matches found</p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Try searching for another song title, artist name, or mood.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {results.tracks.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-display text-base font-bold text-white">
                Songs ({results.tracks.length})
              </h2>
              <div className="space-y-1">
                {results.tracks.map((track) => (
                  <SongRow
                    key={track.id}
                    track={track}
                    queue={results.tracks}
                    onAddToPlaylist={setPlaylistTrack}
                  />
                ))}
              </div>
            </section>
          )}

          {results.artists.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-bold text-white">Artists</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {results.artists.map((artist) => (
                  <Link
                    key={artist.id}
                    to={`/artist/${artist.id}`}
                    className="flex items-center gap-3 rounded-2xl bg-[#151026] p-3 ring-1 ring-white/[0.06] hover:bg-[#1E1638]"
                  >
                    <img
                      src={artist.imageUrl}
                      alt={artist.name}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{artist.name}</p>
                      <p className="truncate text-[11px] text-[#9CA3AF]">{artist.genre}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.albums.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-bold text-white">Albums</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {results.albums.map((album) => (
                  <Link key={album.id} to={`/album/${album.id}`} className="space-y-2">
                    <img
                      src={album.coverUrl}
                      alt={album.title}
                      className="aspect-square w-full rounded-2xl object-cover ring-1 ring-white/10"
                    />
                    <div>
                      <p className="truncate text-sm font-semibold text-white">{album.title}</p>
                      <p className="truncate text-xs text-[#9CA3AF]">{album.artistName}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
