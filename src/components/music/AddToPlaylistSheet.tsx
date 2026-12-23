import React, { useState } from 'react';
import { Check, ListPlus, Plus, X } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import type { Track } from '../../types/music';

interface AddToPlaylistSheetProps {
  track: Track | null;
  onClose: () => void;
}

export const AddToPlaylistSheet: React.FC<AddToPlaylistSheetProps> = ({ track, onClose }) => {
  const { playlists, addTrackToPlaylist, createPlaylist } = useLibrary();
  const [newName, setNewName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  if (!track) return null;

  const handleCreateAndAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createPlaylist(newName.trim(), '', track.id);
    setNewName('');
    setShowCreate(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add to playlist"
        onClick={(e) => e.stopPropagation()}
        className="animate-dv-enter w-full max-w-md rounded-t-3xl border border-white/10 bg-[#120D22] p-5 pb-safe shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={track.coverUrl}
              alt={track.title}
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-white/10"
            />
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-semibold text-white">
                Add to playlist
              </h3>
              <p className="truncate text-xs text-[#9CA3AF]">
                {track.title} • {track.artistName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-[#9CA3AF] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showCreate ? (
          <form onSubmit={handleCreateAndAdd} className="space-y-3 py-1">
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Playlist name (e.g. Late Night Bass)"
              maxLength={80}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex-1 rounded-xl bg-white/5 py-2.5 text-sm font-medium text-[#9CA3AF] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newName.trim()}
                className="dv-btn-primary flex-1 rounded-xl py-2.5 text-sm font-semibold disabled:opacity-45"
              >
                Create & Add
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-3 text-left text-sm font-medium text-[#C084FC] transition hover:bg-white/[0.07]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600/20 text-[#C084FC]">
                <Plus className="h-5 w-5" />
              </span>
              <span>New playlist</span>
            </button>

            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1 no-scrollbar">
              {playlists.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#9CA3AF]">
                  <ListPlus className="mx-auto mb-2 h-6 w-6 opacity-50" />
                  No playlists yet. Create your first one above.
                </div>
              ) : (
                playlists.map((pl) => {
                  const hasTrack = pl.trackIds.includes(track.id);
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => {
                        addTrackToPlaylist(pl.id, track.id);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-2xl p-2.5 text-left transition hover:bg-white/5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={pl.coverUrl || '/artwork/midnight-pulse.jpg'}
                          alt={pl.name}
                          className="h-10 w-10 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{pl.name}</p>
                          <p className="text-xs text-[#9CA3AF]">
                            {pl.trackIds.length} {pl.trackIds.length === 1 ? 'song' : 'songs'}
                          </p>
                        </div>
                      </div>
                      {hasTrack ? (
                        <Check className="h-4 w-4 shrink-0 text-[#C084FC]" />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
