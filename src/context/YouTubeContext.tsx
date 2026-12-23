import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  clearStoredYouTubeApiKey,
  getActiveYouTubeApiKey,
  isYouTubeKeyFromEnv,
  saveStoredYouTubeApiKey,
} from '../services/youtubeService';
import type { YouTubeTrack } from '../types/youtube';
import { readStorage, writeStorage } from '../utils/format';
import { useToast } from './ToastContext';

const YT_LIKED_KEY = 'dv_music_yt_liked_v1';
const YT_RECENT_KEY = 'dv_music_yt_recent_v1';

interface YouTubeContextValue {
  apiKey: string;
  keyFromEnv: boolean;
  setApiKey: (key: string) => void;
  clearApiKey: () => void;
  currentVideo: YouTubeTrack | null;
  queue: YouTubeTrack[];
  isExpanded: boolean;
  likedVideos: YouTubeTrack[];
  recentVideos: YouTubeTrack[];
  playVideo: (track: YouTubeTrack, queue?: YouTubeTrack[]) => void;
  playNext: () => void;
  playPrevious: () => void;
  expandPlayer: () => void;
  minimizePlayer: () => void;
  closePlayer: () => void;
  isLikedVideo: (videoId: string) => boolean;
  toggleLikeVideo: (track: YouTubeTrack) => void;
  clearRecentVideos: () => void;
}

const YouTubeContext = createContext<YouTubeContextValue | null>(null);

export const YouTubeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [apiKey, setApiKeyState] = useState<string>(() => getActiveYouTubeApiKey());
  const [keyFromEnv, setKeyFromEnv] = useState<boolean>(() => isYouTubeKeyFromEnv());
  const [currentVideo, setCurrentVideo] = useState<YouTubeTrack | null>(null);
  const [queue, setQueue] = useState<YouTubeTrack[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [likedVideos, setLikedVideos] = useState<YouTubeTrack[]>(() =>
    readStorage<YouTubeTrack[]>(YT_LIKED_KEY, [])
  );
  const [recentVideos, setRecentVideos] = useState<YouTubeTrack[]>(() =>
    readStorage<YouTubeTrack[]>(YT_RECENT_KEY, [])
  );

  const setApiKey = useCallback(
    (key: string) => {
      const cleaned = key.trim();
      saveStoredYouTubeApiKey(cleaned);
      setApiKeyState(getActiveYouTubeApiKey());
      setKeyFromEnv(isYouTubeKeyFromEnv());
      showToast(cleaned ? 'YouTube API key saved on this device' : 'YouTube API key cleared');
    },
    [showToast]
  );

  const clearApiKey = useCallback(() => {
    clearStoredYouTubeApiKey();
    setApiKeyState(getActiveYouTubeApiKey());
    setKeyFromEnv(isYouTubeKeyFromEnv());
    showToast('Saved YouTube API key removed', 'info');
  }, [showToast]);

  const recordRecent = useCallback((track: YouTubeTrack) => {
    setRecentVideos((prev) => {
      const next = [track, ...prev.filter((v) => v.videoId !== track.videoId)].slice(0, 20);
      writeStorage(YT_RECENT_KEY, next);
      return next;
    });
  }, []);

  const playVideo = useCallback(
    (track: YouTubeTrack, nextQueue?: YouTubeTrack[]) => {
      // Pause any active local HTML5 audio track so audio never overlaps
      window.dispatchEvent(new Event('dv-music:pause-local'));
      document.querySelectorAll('audio').forEach((el) => el.pause());
      if (nextQueue && nextQueue.length > 0) {
        setQueue(nextQueue);
      } else {
        setQueue((prev) =>
          prev.some((t) => t.videoId === track.videoId) ? prev : [track, ...prev]
        );
      }
      setCurrentVideo(track);
      setIsExpanded(true);
      recordRecent(track);
    },
    [recordRecent]
  );

  const playNext = useCallback(() => {
    if (!currentVideo || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.videoId === currentVideo.videoId);
    const next = queue[(idx + 1) % queue.length];
    if (next) {
      setCurrentVideo(next);
      recordRecent(next);
    }
  }, [currentVideo, queue, recordRecent]);

  const playPrevious = useCallback(() => {
    if (!currentVideo || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.videoId === currentVideo.videoId);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) {
      setCurrentVideo(prev);
      recordRecent(prev);
    }
  }, [currentVideo, queue, recordRecent]);

  const expandPlayer = useCallback(() => setIsExpanded(true), []);
  const minimizePlayer = useCallback(() => setIsExpanded(false), []);
  const closePlayer = useCallback(() => {
    setCurrentVideo(null);
    setIsExpanded(false);
  }, []);

  const isLikedVideo = useCallback(
    (videoId: string) => likedVideos.some((v) => v.videoId === videoId),
    [likedVideos]
  );

  const toggleLikeVideo = useCallback(
    (track: YouTubeTrack) => {
      setLikedVideos((prev) => {
        const exists = prev.some((v) => v.videoId === track.videoId);
        const next = exists
          ? prev.filter((v) => v.videoId !== track.videoId)
          : [track, ...prev];
        writeStorage(YT_LIKED_KEY, next);
        showToast(exists ? 'Removed from Liked YouTube Songs' : 'Saved to Liked YouTube Songs');
        return next;
      });
    },
    [showToast]
  );

  const clearRecentVideos = useCallback(() => {
    setRecentVideos([]);
    writeStorage(YT_RECENT_KEY, []);
    showToast('YouTube listening history cleared', 'info');
  }, [showToast]);

  return (
    <YouTubeContext.Provider
      value={{
        apiKey,
        keyFromEnv,
        setApiKey,
        clearApiKey,
        currentVideo,
        queue,
        isExpanded,
        likedVideos,
        recentVideos,
        playVideo,
        playNext,
        playPrevious,
        expandPlayer,
        minimizePlayer,
        closePlayer,
        isLikedVideo,
        toggleLikeVideo,
        clearRecentVideos,
      }}
    >
      {children}
    </YouTubeContext.Provider>
  );
};

export function useYouTube(): YouTubeContextValue {
  const ctx = useContext(YouTubeContext);
  if (!ctx) throw new Error('useYouTube must be used inside YouTubeProvider');
  return ctx;
}
