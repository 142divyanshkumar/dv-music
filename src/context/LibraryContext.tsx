import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadUserLibrary,
  persistLocalLibrary,
  syncClearRecentPlays,
  syncDeletePlaylist,
  syncFavourite,
  syncPlaylist,
  syncRecentPlay,
  syncSavedAlbum,
  type UserLibraryData,
} from '../services/libraryService';
import { catalogService } from '../services/catalogService';
import type { Playlist, RecentPlayItem } from '../types/music';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface LibraryContextValue {
  favouriteIds: string[];
  playlists: Playlist[];
  recentlyPlayed: RecentPlayItem[];
  savedAlbumIds: string[];
  isFavourite: (trackId: string) => boolean;
  toggleFavourite: (trackId: string) => void;
  isAlbumSaved: (albumId: string) => boolean;
  toggleSaveAlbum: (albumId: string) => void;
  createPlaylist: (name: string, description?: string, initialTrackId?: string) => Playlist;
  renamePlaylist: (playlistId: string, name: string, description: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  recordRecentPlay: (trackId: string, progressSec?: number) => void;
  clearRecentlyPlayed: () => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

const EMPTY: UserLibraryData = {
  favouriteIds: [],
  playlists: [],
  recentlyPlayed: [],
  savedAlbumIds: [],
};

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [library, setLibrary] = useState<UserLibraryData>(EMPTY);
  const uid = user?.uid ?? '';

  useEffect(() => {
    let cancelled = false;
    if (!uid) {
      setLibrary(EMPTY);
      return;
    }
    loadUserLibrary(uid).then((data) => {
      if (!cancelled) setLibrary(data);
    });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  const updateState = useCallback(
    (updater: (prev: UserLibraryData) => UserLibraryData) => {
      setLibrary((prev) => {
        const next = updater(prev);
        if (uid) persistLocalLibrary(uid, next);
        return next;
      });
    },
    [uid]
  );

  const isFavourite = useCallback(
    (trackId: string) => library.favouriteIds.includes(trackId),
    [library.favouriteIds]
  );

  const toggleFavourite = useCallback(
    (trackId: string) => {
      const adding = !library.favouriteIds.includes(trackId);
      updateState((prev) => ({
        ...prev,
        favouriteIds: adding
          ? [trackId, ...prev.favouriteIds.filter((id) => id !== trackId)]
          : prev.favouriteIds.filter((id) => id !== trackId),
      }));
      if (uid) syncFavourite(uid, trackId, adding).catch(() => undefined);
      showToast(adding ? 'Added to Favourite Songs' : 'Removed from Favourites', 'success');
    },
    [library.favouriteIds, uid, updateState, showToast]
  );

  const isAlbumSaved = useCallback(
    (albumId: string) => library.savedAlbumIds.includes(albumId),
    [library.savedAlbumIds]
  );

  const toggleSaveAlbum = useCallback(
    (albumId: string) => {
      const saving = !library.savedAlbumIds.includes(albumId);
      updateState((prev) => ({
        ...prev,
        savedAlbumIds: saving
          ? [albumId, ...prev.savedAlbumIds.filter((id) => id !== albumId)]
          : prev.savedAlbumIds.filter((id) => id !== albumId),
      }));
      if (uid) syncSavedAlbum(uid, albumId, saving).catch(() => undefined);
      showToast(saving ? 'Album saved to Library' : 'Album removed from Library', 'success');
    },
    [library.savedAlbumIds, uid, updateState, showToast]
  );

  const createPlaylist = useCallback(
    (name: string, description = '', initialTrackId?: string): Playlist => {
      const firstTrack = initialTrackId ? catalogService.getTrackById(initialTrackId) : undefined;
      const playlist: Playlist = {
        id: `pl-${Date.now()}`,
        name: name.trim(),
        description: description.trim() || 'Custom DV MUSIC playlist',
        trackIds: initialTrackId ? [initialTrackId] : [],
        coverUrl: firstTrack?.coverUrl ?? '/artwork/midnight-pulse.jpg',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      updateState((prev) => ({ ...prev, playlists: [playlist, ...prev.playlists] }));
      if (uid) syncPlaylist(uid, playlist).catch(() => undefined);
      showToast(`Created "${playlist.name}"`, 'success');
      return playlist;
    },
    [uid, updateState, showToast]
  );

  const renamePlaylist = useCallback(
    (playlistId: string, name: string, description: string) => {
      let updated: Playlist | null = null;
      updateState((prev) => ({
        ...prev,
        playlists: prev.playlists.map((pl) => {
          if (pl.id !== playlistId) return pl;
          updated = { ...pl, name: name.trim(), description: description.trim(), updatedAt: Date.now() };
          return updated;
        }),
      }));
      if (uid && updated) syncPlaylist(uid, updated).catch(() => undefined);
      showToast('Playlist updated', 'success');
    },
    [uid, updateState, showToast]
  );

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      updateState((prev) => ({
        ...prev,
        playlists: prev.playlists.filter((pl) => pl.id !== playlistId),
      }));
      if (uid) syncDeletePlaylist(uid, playlistId).catch(() => undefined);
      showToast('Playlist deleted', 'info');
    },
    [uid, updateState, showToast]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      let updated: Playlist | null = null;
      let alreadyExists = false;
      updateState((prev) => ({
        ...prev,
        playlists: prev.playlists.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (pl.trackIds.includes(trackId)) {
            alreadyExists = true;
            return pl;
          }
          const track = catalogService.getTrackById(trackId);
          updated = {
            ...pl,
            trackIds: [...pl.trackIds, trackId],
            coverUrl: pl.trackIds.length === 0 && track ? track.coverUrl : pl.coverUrl,
            updatedAt: Date.now(),
          };
          return updated;
        }),
      }));
      if (alreadyExists) {
        showToast('Song is already in that playlist', 'info');
        return;
      }
      if (uid && updated) syncPlaylist(uid, updated).catch(() => undefined);
      showToast('Added to playlist', 'success');
    },
    [uid, updateState, showToast]
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      let updated: Playlist | null = null;
      updateState((prev) => ({
        ...prev,
        playlists: prev.playlists.map((pl) => {
          if (pl.id !== playlistId) return pl;
          updated = {
            ...pl,
            trackIds: pl.trackIds.filter((id) => id !== trackId),
            updatedAt: Date.now(),
          };
          return updated;
        }),
      }));
      if (uid && updated) syncPlaylist(uid, updated).catch(() => undefined);
      showToast('Removed from playlist', 'info');
    },
    [uid, updateState, showToast]
  );

  const recordRecentPlay = useCallback(
    (trackId: string, progressSec = 0) => {
      if (!uid) return;
      const item: RecentPlayItem = { trackId, playedAt: Date.now(), progressSec };
      updateState((prev) => ({
        ...prev,
        recentlyPlayed: [
          item,
          ...prev.recentlyPlayed.filter((r) => r.trackId !== trackId),
        ].slice(0, 30),
      }));
      syncRecentPlay(uid, item).catch(() => undefined);
    },
    [uid, updateState]
  );

  const clearRecentlyPlayed = useCallback(() => {
    updateState((prev) => ({ ...prev, recentlyPlayed: [] }));
    if (uid) syncClearRecentPlays(uid).catch(() => undefined);
    showToast('Listening history cleared', 'info');
  }, [uid, updateState, showToast]);

  return (
    <LibraryContext.Provider
      value={{
        favouriteIds: library.favouriteIds,
        playlists: library.playlists,
        recentlyPlayed: library.recentlyPlayed,
        savedAlbumIds: library.savedAlbumIds,
        isFavourite,
        toggleFavourite,
        isAlbumSaved,
        toggleSaveAlbum,
        createPlaylist,
        renamePlaylist,
        deletePlaylist,
        addTrackToPlaylist,
        removeTrackFromPlaylist,
        recordRecentPlay,
        clearRecentlyPlayed,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider');
  return ctx;
}
