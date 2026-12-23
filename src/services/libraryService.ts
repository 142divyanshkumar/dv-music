import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import type { Playlist, RecentPlayItem } from '../types/music';
import { readStorage, writeStorage } from '../utils/format';

export interface UserLibraryData {
  favouriteIds: string[];
  playlists: Playlist[];
  recentlyPlayed: RecentPlayItem[];
  savedAlbumIds: string[];
}

const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-midnight-vibes',
    name: 'Midnight Drive',
    description: 'Deep purple electronics and twilight synthwave cuts.',
    trackIds: ['trk-1', 'trk-7', 'trk-2', 'trk-11'],
    coverUrl: '/artwork/midnight-pulse.jpg',
    createdAt: Date.now() - 86400000 * 4,
    updatedAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'pl-focus-flow',
    name: 'Deep Focus',
    description: 'Weightless ambient and gentle acoustic instrumentals.',
    trackIds: ['trk-5', 'trk-6', 'trk-9', 'trk-3'],
    coverUrl: '/artwork/cosmic-drift.jpg',
    createdAt: Date.now() - 86400000 * 7,
    updatedAt: Date.now() - 86400000 * 2,
  },
];

function storageKey(uid: string): string {
  return `dv_music_library_v1_${uid}`;
}

function useRemote(uid: string): boolean {
  return Boolean(isFirebaseConfigured && db && uid && !uid.startsWith('guest-') && !uid.startsWith('local-'));
}

export async function loadUserLibrary(uid: string): Promise<UserLibraryData> {
  if (!uid) {
    return { favouriteIds: [], playlists: DEFAULT_PLAYLISTS, recentlyPlayed: [], savedAlbumIds: [] };
  }

  if (useRemote(uid) && db) {
    try {
      const [favSnap, plSnap, recSnap, albSnap] = await Promise.all([
        getDocs(collection(db, 'users', uid, 'favourites')),
        getDocs(query(collection(db, 'users', uid, 'playlists'), orderBy('updatedAt', 'desc'))),
        getDocs(query(collection(db, 'users', uid, 'recentlyPlayed'), orderBy('playedAt', 'desc'))),
        getDocs(collection(db, 'users', uid, 'savedAlbums')),
      ]);

      const playlists = plSnap.docs.map((d) => d.data() as Playlist);
      const data: UserLibraryData = {
        favouriteIds: favSnap.docs.map((d) => d.id),
        playlists: playlists.length > 0 ? playlists : [],
        recentlyPlayed: recSnap.docs.map((d) => d.data() as RecentPlayItem),
        savedAlbumIds: albSnap.docs.map((d) => d.id),
      };
      writeStorage(storageKey(uid), data);
      return data;
    } catch {
      // Offline cache fallback
    }
  }

  return readStorage<UserLibraryData>(storageKey(uid), {
    favouriteIds: ['trk-1', 'trk-3', 'trk-7'],
    playlists: DEFAULT_PLAYLISTS,
    recentlyPlayed: [
      { trackId: 'trk-1', playedAt: Date.now() - 1000 * 60 * 18, progressSec: 9 },
      { trackId: 'trk-3', playedAt: Date.now() - 1000 * 60 * 95, progressSec: 12 },
    ],
    savedAlbumIds: ['album-midnight-pulse', 'album-velvet-horizon'],
  });
}

export function persistLocalLibrary(uid: string, data: UserLibraryData): void {
  if (!uid) return;
  writeStorage(storageKey(uid), data);
}

export async function syncFavourite(uid: string, trackId: string, isFav: boolean): Promise<void> {
  if (!useRemote(uid) || !db) return;
  const ref = doc(db, 'users', uid, 'favourites', trackId);
  if (isFav) {
    await setDoc(ref, { trackId, addedAt: Date.now() });
  } else {
    await deleteDoc(ref);
  }
}

export async function syncPlaylist(uid: string, playlist: Playlist): Promise<void> {
  if (!useRemote(uid) || !db) return;
  await setDoc(doc(db, 'users', uid, 'playlists', playlist.id), playlist);
}

export async function syncDeletePlaylist(uid: string, playlistId: string): Promise<void> {
  if (!useRemote(uid) || !db) return;
  await deleteDoc(doc(db, 'users', uid, 'playlists', playlistId));
}

export async function syncRecentPlay(uid: string, item: RecentPlayItem): Promise<void> {
  if (!useRemote(uid) || !db) return;
  await setDoc(doc(db, 'users', uid, 'recentlyPlayed', item.trackId), item);
}

export async function syncClearRecentPlays(uid: string): Promise<void> {
  if (!useRemote(uid) || !db) return;
  const snap = await getDocs(collection(db, 'users', uid, 'recentlyPlayed'));
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

export async function syncSavedAlbum(uid: string, albumId: string, saved: boolean): Promise<void> {
  if (!useRemote(uid) || !db) return;
  const ref = doc(db, 'users', uid, 'savedAlbums', albumId);
  if (saved) {
    await setDoc(ref, { albumId, savedAt: Date.now() });
  } else {
    await deleteDoc(ref);
  }
}
