import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Disc3, Heart, ListMusic, Plus } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { catalogService } from '../services/catalogService';

export const LibraryScreen: React.FC = () => {
  const { favouriteIds, playlists, recentlyPlayed, savedAlbumIds } = useLibrary();

  const savedAlbums = savedAlbumIds
    .map((id) => catalogService.getAlbumById(id))
    .filter((a) => Boolean(a));

  const shortcuts = [
    {
      to: '/favourites',
      title: 'Favourite Songs',
      subtitle: `${favouriteIds.length} liked`,
      icon: Heart,
      accent: 'from-[#7C3AED] to-[#A855F7]',
    },
    {
      to: '/playlists',
      title: 'Your Playlists',
      subtitle: `${playlists.length} lists`,
      icon: ListMusic,
      accent: 'from-[#5B21B6] to-[#9333EA]',
    },
    {
      to: '/recent',
      title: 'Recently Played',
      subtitle: `${recentlyPlayed.length} tracks`,
      icon: Clock,
      accent: 'from-[#4C1D95] to-[#7C3AED]',
    },
    {
      to: '/categories',
      title: 'Browse Genres',
      subtitle: `${catalogService.getAllCategories().length} moods`,
      icon: Disc3,
      accent: 'from-[#6D28D9] to-[#C084FC]',
    },
  ];

  return (
    <div className="animate-dv-enter space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Music Library</h1>
          <p className="mt-0.5 text-xs text-[#9CA3AF]">
            Everything you saved, liked, and curated.
          </p>
        </div>
        <Link
          to="/playlists"
          className="dv-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>Playlist</span>
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {shortcuts.map(({ to, title, subtitle, icon: Icon, accent }) => (
          <Link
            key={to}
            to={to}
            className="dv-surface group flex flex-col gap-3 rounded-2xl p-4 transition hover:bg-[#1E1638]"
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white shadow-lg`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="text-xs text-[#9CA3AF]">{subtitle}</p>
            </div>
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Playlists</h2>
          <Link to="/playlists" className="inline-flex items-center text-xs font-semibold text-[#C084FC] hover:underline">
            Manage <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="space-y-2">
          {playlists.length === 0 ? (
            <p className="dv-surface rounded-2xl p-6 text-center text-xs text-[#9CA3AF]">
              No playlists created yet.
            </p>
          ) : (
            playlists.map((pl) => (
              <Link
                key={pl.id}
                to={`/playlists/${pl.id}`}
                className="flex items-center gap-3 rounded-2xl bg-[#140F24] p-2.5 ring-1 ring-white/[0.06] transition hover:bg-[#1D1535]"
              >
                <img
                  src={pl.coverUrl || '/artwork/midnight-pulse.jpg'}
                  alt={pl.name}
                  className="h-14 w-14 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{pl.name}</p>
                  <p className="truncate text-xs text-[#9CA3AF]">
                    Playlist • {pl.trackIds.length} {pl.trackIds.length === 1 ? 'song' : 'songs'}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#6B7280]" />
              </Link>
            ))
          )}
        </div>
      </section>

      {savedAlbums.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-white">Saved Albums</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {savedAlbums.map((album) =>
              album ? (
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
              ) : null
            )}
          </div>
        </section>
      )}
    </div>
  );
};
