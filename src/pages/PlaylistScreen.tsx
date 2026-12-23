import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3, ListMusic, Play, Plus, Shuffle, Trash2, X } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { SongRow } from '../components/music/SongRow';

export const PlaylistScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { playlists, createPlaylist, renamePlaylist, deletePlaylist, addTrackToPlaylist, removeTrackFromPlaylist } =
    useLibrary();
  const { playTrack, shuffle, toggleShuffle } = usePlayer();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [showAddPicker, setShowAddPicker] = useState(false);

  const selected = id ? playlists.find((p) => p.id === id) : undefined;
  const allTracks = catalogService.getAllTracks();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createPlaylist(newName, newDesc);
    setNewName('');
    setNewDesc('');
    setShowCreateModal(false);
    navigate(`/playlists/${created.id}`);
  };

  // Detail view for a specific playlist
  if (selected) {
    const tracks = selected.trackIds
      .map((tid) => catalogService.getTrackById(tid))
      .filter((t): t is Track => Boolean(t));
    const availableToAdd = allTracks.filter((t) => !selected.trackIds.includes(t.id));

    return (
      <div className="animate-dv-enter space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/playlists')}
            className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-[#E5E7EB] hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Playlists</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditName(selected.name);
                setEditDesc(selected.description);
                setEditing((v) => !v);
              }}
              aria-label="Edit playlist"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-[#E5E7EB] hover:bg-white/10"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                deletePlaylist(selected.id);
                navigate('/playlists', { replace: true });
              }}
              aria-label="Delete playlist"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <header className="dv-surface rounded-3xl p-6">
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editName.trim()) return;
                renamePlaylist(selected.id, editName, editDesc);
                setEditing(false);
              }}
              className="space-y-3"
            >
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={80}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white focus:border-[#A855F7] focus:outline-none"
              />
              <input
                type="text"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Description"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl bg-white/5 px-4 py-2 text-xs font-semibold text-[#9CA3AF]"
                >
                  Cancel
                </button>
                <button type="submit" className="dv-btn-primary rounded-xl px-5 py-2 text-xs font-bold">
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
              <img
                src={selected.coverUrl || '/artwork/midnight-pulse.jpg'}
                alt={selected.name}
                className="h-36 w-36 rounded-2xl object-cover shadow-2xl ring-1 ring-white/15"
              />
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
                  Playlist • {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
                </p>
                <h1 className="font-display text-3xl font-bold text-white">{selected.name}</h1>
                <p className="text-sm text-[#9CA3AF]">{selected.description}</p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-2 sm:justify-start">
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
                    disabled={tracks.length === 0}
                    onClick={() => {
                      if (!shuffle) toggleShuffle();
                      if (tracks.length > 0) {
                        playTrack(tracks[Math.floor(Math.random() * tracks.length)], tracks);
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-45"
                  >
                    <Shuffle className="h-4 w-4" />
                    <span>Shuffle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddPicker((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/40 bg-purple-600/15 px-4 py-2.5 text-sm font-semibold text-[#C084FC]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Songs</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        {showAddPicker && (
          <section className="dv-surface space-y-2 rounded-3xl p-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-sm font-bold text-white">Add songs to this playlist</h2>
              <button
                type="button"
                onClick={() => setShowAddPicker(false)}
                className="text-[#9CA3AF] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {availableToAdd.length === 0 ? (
              <p className="py-3 text-center text-xs text-[#9CA3AF]">
                All catalog songs are already in this playlist.
              </p>
            ) : (
              <div className="max-h-60 space-y-1.5 overflow-y-auto no-scrollbar">
                {availableToAdd.map((t) => (
                  <div key={t.id} className="flex items-center justify-between rounded-xl p-2 hover:bg-white/5">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={t.coverUrl} alt={t.title} className="h-10 w-10 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{t.title}</p>
                        <p className="truncate text-xs text-[#9CA3AF]">{t.artistName}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addTrackToPlaylist(selected.id, t.id)}
                      className="rounded-full bg-purple-600/25 px-3 py-1.5 text-xs font-semibold text-[#C084FC] hover:bg-purple-600/40"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="space-y-1">
          {tracks.length === 0 ? (
            <div className="dv-surface rounded-3xl px-6 py-12 text-center">
              <ListMusic className="mx-auto mb-3 h-8 w-8 text-[#6B7280]" />
              <p className="font-display text-base font-semibold text-white">This playlist is empty</p>
              <p className="mt-1 text-xs text-[#9CA3AF]">Tap "Add Songs" above to start building it.</p>
            </div>
          ) : (
            tracks.map((track) => (
              <SongRow
                key={track.id}
                track={track}
                queue={tracks}
                onRemove={(t) => removeTrackFromPlaylist(selected.id, t.id)}
              />
            ))
          )}
        </section>
      </div>
    );
  }

  // Playlists overview screen
  return (
    <div className="animate-dv-enter space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Playlists</h1>
          <p className="mt-0.5 text-xs text-[#9CA3AF]">
            {playlists.length} custom {playlists.length === 1 ? 'collection' : 'collections'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="dv-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>New Playlist</span>
        </button>
      </header>

      {playlists.length === 0 ? (
        <div className="dv-surface rounded-3xl px-6 py-14 text-center">
          <ListMusic className="mx-auto mb-3 h-9 w-9 text-[#6B7280]" />
          <p className="font-display text-base font-semibold text-white">No playlists yet</p>
          <p className="mt-1 text-xs text-[#9CA3AF]">Create your first playlist to organize favourites.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {playlists.map((pl) => (
            <Link
              key={pl.id}
              to={`/playlists/${pl.id}`}
              className="group dv-surface overflow-hidden rounded-2xl p-3 transition hover:bg-[#1E1638]"
            >
              <img
                src={pl.coverUrl || '/artwork/midnight-pulse.jpg'}
                alt={pl.name}
                className="aspect-square w-full rounded-xl object-cover ring-1 ring-white/10 transition group-hover:scale-[1.02]"
              />
              <p className="mt-3 truncate text-sm font-semibold text-white">{pl.name}</p>
              <p className="truncate text-xs text-[#9CA3AF]">
                {pl.trackIds.length} {pl.trackIds.length === 1 ? 'song' : 'songs'}
              </p>
            </Link>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="animate-dv-enter w-full max-w-sm space-y-4 rounded-t-3xl border border-white/10 bg-[#120D22] p-6 pb-safe sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">Create Playlist</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-[#9CA3AF] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              autoFocus
              type="text"
              required
              maxLength={80}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Playlist title"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
            />
            <input
              type="text"
              maxLength={140}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
            />
            <button type="submit" className="dv-btn-primary w-full rounded-xl py-3.5 text-sm font-bold">
              Create Playlist
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
