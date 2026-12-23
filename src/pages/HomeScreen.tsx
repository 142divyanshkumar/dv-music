import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Play, Settings } from 'lucide-react';
import { YouTubeIcon } from '../components/ui/YouTubeIcon';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { getGreeting } from '../utils/format';
import { DVLogo } from '../components/brand/DVLogo';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

export const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const { recentlyPlayed } = useLibrary();
  const { playTrack, openPlayer } = usePlayer();
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);

  const trending = catalogService.getTrendingTracks();
  const albums = catalogService.getAllAlbums();
  const artists = catalogService.getAllArtists();
  const categories = catalogService.getAllCategories();
  const featured = trending[0];

  const recentTracks = recentlyPlayed
    .map((r) => catalogService.getTrackById(r.trackId))
    .filter((t): t is Track => Boolean(t))
    .slice(0, 4);

  const firstName = user?.displayName?.split(' ')[0] || 'Listener';

  return (
    <div className="animate-dv-enter space-y-8">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <DVLogo size={36} className="md:hidden" />
          <div>
            <p className="text-xs font-medium text-[#9CA3AF]">{getGreeting()}</p>
            <h1 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
              {firstName}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/settings"
            aria-label="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-[#E5E7EB] transition hover:bg-white/10"
          >
            <Settings className="h-[18px] w-[18px]" />
          </Link>
          <Link
            to="/profile"
            aria-label="User profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-xs font-bold text-white shadow-lg"
          >
            {user?.photoInitials || 'DV'}
          </Link>
        </div>
      </header>

      {/* Featured hero banner */}
      {featured && (
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#120D22] shadow-[0_24px_60px_-20px_rgba(124,58,237,0.45)]">
          <img
            src="/artwork/hero-waves.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="relative flex flex-col gap-5 bg-gradient-to-r from-[#07060D]/90 via-[#0F0920]/70 to-transparent p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-md space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C084FC]">
                Featured Premiere • #1 Trending
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                {featured.title}
              </h2>
              <p className="text-sm text-[#D1D5DB]">
                {featured.artistName} • {featured.albumTitle} • {featured.mood}
              </p>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playTrack(featured, trending);
                    openPlayer();
                  }}
                  className="dv-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>Play Now</span>
                </button>
                <Link
                  to={`/album/${featured.albumId}`}
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  View Album
                </Link>
              </div>
            </div>
            <img
              src={featured.coverUrl}
              alt={featured.title}
              className="hidden h-36 w-36 shrink-0 rounded-2xl object-cover shadow-2xl ring-1 ring-white/15 sm:block"
            />
          </div>
        </section>
      )}

      {/* Online YouTube Music shortcut */}
      <Link
        to="/youtube"
        className="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/20 bg-gradient-to-r from-[#220F28] via-[#1B102F] to-[#130C24] p-4 transition hover:border-rose-400/40"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
            <YouTubeIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-white">
              Online Songs via YouTube
            </p>
            <p className="truncate text-xs text-[#9CA3AF]">
              Search Hindi, Punjabi, English & trending hits
            </p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#C084FC]" />
      </Link>

      {/* Quick picks grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Quick Picks</h2>
          <Link to="/trending" className="inline-flex items-center text-xs font-semibold text-[#C084FC] hover:underline">
            See all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {trending.slice(0, 6).map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => playTrack(track, trending)}
              className="group flex items-center gap-2 overflow-hidden rounded-2xl bg-[#151026]/90 pr-2.5 text-left ring-1 ring-white/[0.06] transition hover:bg-[#1E1638]"
            >
              <img src={track.coverUrl} alt={track.title} className="h-12 w-12 shrink-0 object-cover sm:h-14 sm:w-14" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold text-white sm:text-xs">{track.title}</p>
                <p className="truncate text-[10px] text-[#9CA3AF] sm:text-[11px]">{track.artistName}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Played */}
      {recentTracks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Recently Played</h2>
            <Link to="/recent" className="inline-flex items-center text-xs font-semibold text-[#C084FC] hover:underline">
              History <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-1">
            {recentTracks.map((track) => (
              <SongRow
                key={track.id}
                track={track}
                queue={recentTracks}
                onAddToPlaylist={setPlaylistTrack}
              />
            ))}
          </div>
        </section>
      )}

      {/* Featured Albums */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Featured Albums</h2>
          <Link to="/categories" className="inline-flex items-center text-xs font-semibold text-[#C084FC] hover:underline">
            Explore <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {albums.map((album) => (
            <Link
              key={album.id}
              to={`/album/${album.id}`}
              className="group w-40 shrink-0 space-y-2.5"
            >
              <div className="relative aspect-square overflow-hidden rounded-2xl ring-1 ring-white/10">
                <img
                  src={album.coverUrl}
                  alt={album.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div>
                <p className="truncate text-sm font-semibold text-white">{album.title}</p>
                <p className="truncate text-xs text-[#9CA3AF]">
                  {album.artistName} • {album.year}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Artists */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-white">Popular Artists</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {artists.map((artist) => (
            <Link
              key={artist.id}
              to={`/artist/${artist.id}`}
              className="group flex flex-col items-center rounded-2xl bg-[#120D22]/80 p-4 text-center ring-1 ring-white/[0.06] transition hover:bg-[#1A1330]"
            >
              <img
                src={artist.imageUrl}
                alt={artist.name}
                className="h-24 w-24 rounded-full object-cover shadow-xl ring-2 ring-purple-500/30 transition duration-300 group-hover:scale-105"
              />
              <p className="mt-3 text-sm font-semibold text-white">{artist.name}</p>
              <p className="text-[11px] text-[#9CA3AF]">{artist.genre}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Browse Categories */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Moods & Categories</h2>
          <Link to="/categories" className="inline-flex items-center text-xs font-semibold text-[#C084FC] hover:underline">
            All <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              to={`/categories?id=${cat.id}`}
              style={{
                background: `linear-gradient(135deg, ${cat.gradientFrom}, ${cat.gradientTo})`,
              }}
              className="relative h-24 overflow-hidden rounded-2xl p-4 ring-1 ring-white/10 transition active:scale-[0.98]"
            >
              <p className="relative z-10 max-w-[68%] font-display text-sm font-bold text-white sm:text-base">{cat.name}</p>
              <p className="relative z-10 mt-0.5 max-w-[68%] text-[10px] text-white/80 line-clamp-2 sm:text-[11px]">{cat.tagline}</p>
              <img
                src={cat.coverUrl}
                alt=""
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 h-16 w-16 rotate-12 rounded-xl object-cover opacity-80 shadow-lg"
              />
            </Link>
          ))}
        </div>
      </section>

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
