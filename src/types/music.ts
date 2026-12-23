export type RepeatMode = 'off' | 'all' | 'one';

export type AudioQuality = 'standard' | 'high' | 'lossless';

export type AccentStyle = 'royal' | 'violet' | 'obsidian';

export interface Track {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  categoryId: string;
  categoryName: string;
  duration: number; // seconds
  audioUrl: string;
  coverUrl: string;
  year: number;
  playCount: number;
  trendingRank?: number;
  mood: string;
  bpm: number;
  licenseNote: string;
}

export interface Artist {
  id: string;
  name: string;
  bio: string;
  genre: string;
  origin: string;
  imageUrl: string;
  monthlyListeners: number;
  verified: boolean;
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  year: number;
  genre: string;
  coverUrl: string;
  description: string;
  trackIds: string[];
}

export interface MusicCategory {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  gradientFrom: string;
  gradientTo: string;
  coverUrl: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  coverUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export interface RecentPlayItem {
  trackId: string;
  playedAt: number;
  progressSec: number;
}

export interface UserSettings {
  audioQuality: AudioQuality;
  autoplay: boolean;
  crossfade: boolean;
  notifications: boolean;
  dataSaver: boolean;
  accentStyle: AccentStyle;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoInitials: string;
  createdAt: number;
  isDemo?: boolean;
  settings: UserSettings;
}

export const DEFAULT_SETTINGS: UserSettings = {
  audioQuality: 'high',
  autoplay: true,
  crossfade: false,
  notifications: true,
  dataSaver: false,
  accentStyle: 'royal',
};
