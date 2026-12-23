import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookmarkCheck, Play, Shuffle } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { formatDuration } from '../utils/format';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

export const AlbumDetailsScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { playTrack, shuffle, toggleShuffle } = usePlayer();
  const { isAlbumSaved, toggleSaveAlbum } = useLibrary();
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);

  const album = id ? catalogService.getAlbumById(id) : undefined;
  if (!album) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-lg font-semibold text-white">Album not found</p>
        <Link to="/home" className="mt-3 inline-block text-sm text-[#C084FC] hover:underline">
          Back to Home
        </Link>
      </div>
    );
  }

  const tracks = catalogService.getTracksByAlbum(album.id);
  const totalDuration = tracks.reduce((sum, t) => sum + t.duration, 0);
  const saved = isAlbumSaved(album.id);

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

      <header className="dv-surface flex flex-col items-center gap-6 rounded-3xl p-6 text-center sm:flex-row sm:text-left">
        <img
          src={album.coverUrl}
          alt={album.title}
          className="h-44 w-44 shrink-0 rounded-2xl object-cover shadow-[0_24px_60px_-14px_rgba(124,58,237,0.45)] ring-1 ring-white/15"
        />
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
            Album • {album.genre} • {album.year}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            {album.title}
          </h1>
          <Link
            to={`/artist/${album.artistId}`}
            className="inline-block text-sm font-semibold text-[#E9D5FF] hover:underline"
          >
            {album.artistName}
          </Link>
          <p className="max-w-lg text-xs leading-relaxed text-[#9CA3AF]">
            {album.description} • {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} •{' '}
            {formatDuration(totalDuration)}
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 pt-2 sm:justify-start">
            <button
              type="button"
              disabled={tracks.length === 0}
              onClick={() => tracks[0] && playTrack(tracks[0], tracks)}
              className="dv-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-45"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>Play Album</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!shuffle) toggleShuffle();
                if (tracks.length > 0) {
                  playTrack(tracks[Math.floor(Math.random() * tracks.length)], tracks);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <Shuffle className="h-4 w-4" />
              <span>Shuffle</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSaveAlbum(album.id)}
              aria-label={saved ? 'Remove saved album' : 'Save album'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                saved
                  ? 'border-[#A855F7]/50 bg-purple-600/20 text-[#C084FC]'
                  : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
              }`}
            >
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </header>

      <section className="space-y-1">
        {tracks.map((track, idx) => (
          <SongRow
            key={track.id}
            track={track}
            queue={tracks}
            index={idx}
            showRank
            onAddToPlaylist={setPlaylistTrack}
          />
        ))}
      </section>

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
