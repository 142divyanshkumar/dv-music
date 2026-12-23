import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Play, Shuffle } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { formatListeners } from '../utils/format';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

export const ArtistDetailsScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { playTrack, shuffle, toggleShuffle } = usePlayer();
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);

  const artist = id ? catalogService.getArtistById(id) : undefined;
  if (!artist) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-lg font-semibold text-white">Artist not found</p>
        <Link to="/home" className="mt-3 inline-block text-sm text-[#C084FC] hover:underline">
          Back to Home
        </Link>
      </div>
    );
  }

  const tracks = catalogService.getTracksByArtist(artist.id);
  const albums = catalogService.getAlbumsByArtist(artist.id);

  return (
    <div className="animate-dv-enter space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-[#E5E7EB] hover:bg-white/10"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back</span>
      </button>

      <header className="dv-surface relative overflow-hidden rounded-3xl p-6">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <img
            src={artist.imageUrl}
            alt={artist.name}
            className="h-28 w-28 shrink-0 rounded-full object-cover shadow-2xl ring-2 ring-[#A855F7]/50 sm:h-32 sm:w-32"
          />
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C084FC]">
              {artist.verified && <BadgeCheck className="h-4 w-4 fill-[#7C3AED] text-white" />}
              <span>{artist.genre} • {artist.origin}</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              {artist.name}
            </h1>
            <p className="text-xs font-medium text-[#9CA3AF]">
              {formatListeners(artist.monthlyListeners)} monthly listeners
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-[#D1D5DB]">{artist.bio}</p>

            <div className="flex flex-wrap justify-center gap-3 pt-2 sm:justify-start">
              <button
                type="button"
                disabled={tracks.length === 0}
                onClick={() => tracks[0] && playTrack(tracks[0], tracks)}
                className="dv-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-45"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>Play</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!shuffle) toggleShuffle();
                  if (tracks.length > 0) {
                    const pick = tracks[Math.floor(Math.random() * tracks.length)];
                    playTrack(pick, tracks);
                  }
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <Shuffle className="h-4 w-4" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-white">Popular Tracks</h2>
        <div className="space-y-1">
          {tracks.map((track, i) => (
            <SongRow
              key={track.id}
              track={track}
              queue={tracks}
              index={i}
              showRank
              onAddToPlaylist={setPlaylistTrack}
            />
          ))}
        </div>
      </section>

      {albums.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-white">Discography</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {albums.map((album) => (
              <Link key={album.id} to={`/album/${album.id}`} className="group space-y-2">
                <img
                  src={album.coverUrl}
                  alt={album.title}
                  className="aspect-square w-full rounded-2xl object-cover ring-1 ring-white/10 transition duration-300 group-hover:scale-[1.02]"
                />
                <div>
                  <p className="truncate text-sm font-semibold text-white">{album.title}</p>
                  <p className="text-xs text-[#9CA3AF]">
                    {album.year} • {album.genre}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
