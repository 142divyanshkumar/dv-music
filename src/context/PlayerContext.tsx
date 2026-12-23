import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { catalogService } from '../services/catalogService';
import type { RepeatMode, Track } from '../types/music';
import { triggerHaptic } from '../lib/native';
import { readStorage, writeStorage } from '../utils/format';
import { useLibrary } from './LibraryContext';

const PLAYER_PREFS_KEY = 'dv_music_player_prefs_v1';

interface PlayerContextValue {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  isPlayerOpen: boolean;
  isBuffering: boolean;
  playTrack: (track: Track, newQueue?: Track[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  openPlayer: () => void;
  closePlayer: () => void;
  addToQueue: (track: Track) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { recordRecentPlay } = useLibrary();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const savedPrefs = readStorage<{ volume: number; shuffle: boolean; repeat: RepeatMode }>(
    PLAYER_PREFS_KEY,
    { volume: 0.85, shuffle: false, repeat: 'all' }
  );

  const [queue, setQueue] = useState<Track[]>(() => catalogService.getAllTracks());
  const [currentTrack, setCurrentTrack] = useState<Track | null>(() => catalogService.getAllTracks()[0] ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(() => catalogService.getAllTracks()[0]?.duration ?? 0);
  const [volume, setVolumeState] = useState(savedPrefs.volume);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(savedPrefs.shuffle);
  const [repeat, setRepeat] = useState<RepeatMode>(savedPrefs.repeat);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  const playNextRef = useRef<() => void>(() => undefined);
  const playPrevRef = useRef<() => void>(() => undefined);

  // Initialize single shared HTML5 audio element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = savedPrefs.volume;
    audioRef.current = audio;

    const handleTime = () => setCurrentTime(audio.currentTime || 0);
    const handleLoaded = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      setIsBuffering(false);
    };
    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
    };
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => playNextRef.current();
    const handleError = () => {
      setIsBuffering(false);
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', handleTime);
    audio.addEventListener('loadedmetadata', handleLoaded);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTime);
      audio.removeEventListener('loadedmetadata', handleLoaded);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause local audio if external YouTube player starts
  useEffect(() => {
    const handlePauseLocal = () => {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };
    window.addEventListener('dv-music:pause-local', handlePauseLocal);
    return () => window.removeEventListener('dv-music:pause-local', handlePauseLocal);
  }, []);

  // Persist player preferences
  useEffect(() => {
    writeStorage(PLAYER_PREFS_KEY, { volume, shuffle, repeat });
  }, [volume, shuffle, repeat]);

  // Sync volume & mute to audio element
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : Math.max(0, Math.min(1, volume));
  }, [volume, isMuted]);

  const startPlayback = useCallback(
    (track: Track) => {
      const audio = audioRef.current;
      if (!audio) return;
      window.dispatchEvent(new Event('dv-music:pause-youtube'));
      if (audio.getAttribute('data-track-id') !== track.id) {
        audio.src = track.audioUrl;
        audio.setAttribute('data-track-id', track.id);
        audio.load();
      }
      setCurrentTrack(track);
      setDuration(track.duration);
      setCurrentTime(0);
      setIsBuffering(true);
      recordRecentPlay(track.id, 0);
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setIsPlaying(true);
          setIsBuffering(false);
        }).catch(() => {
          setIsPlaying(false);
          setIsBuffering(false);
        });
      }
    },
    [recordRecentPlay]
  );

  const playTrack = useCallback(
    (track: Track, newQueue?: Track[]) => {
      triggerHaptic('light');
      if (newQueue && newQueue.length > 0) {
        setQueue(newQueue);
      } else if (!queue.some((t) => t.id === track.id)) {
        setQueue((prev) => [track, ...prev]);
      }
      startPlayback(track);
    },
    [queue, startPlayback]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    triggerHaptic('light');
    if (audio.getAttribute('data-track-id') !== currentTrack.id) {
      startPlayback(currentTrack);
      return;
    }
    if (audio.paused) {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTrack, startPlayback]);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    const audio = audioRef.current;
    if (repeat === 'one' && currentTrack && audio) {
      audio.currentTime = 0;
      setCurrentTime(0);
      audio.play().catch(() => undefined);
      return;
    }
    const idx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : -1;
    let nextIdx = idx + 1;
    if (shuffle && queue.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * queue.length);
      } while (nextIdx === idx);
    } else if (nextIdx >= queue.length) {
      if (repeat === 'all') {
        nextIdx = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }
    startPlayback(queue[nextIdx]);
  }, [queue, currentTrack, shuffle, repeat, startPlayback]);

  const playPrevious = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (queue.length === 0) return;
    const idx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : 0;
    const prevIdx = idx <= 0 ? queue.length - 1 : idx - 1;
    startPlayback(queue[prevIdx]);
  }, [queue, currentTrack, startPlayback]);

  useEffect(() => {
    playNextRef.current = playNext;
    playPrevRef.current = playPrevious;
  }, [playNext, playPrevious]);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    const clamped = Math.max(0, Math.min(duration || 0, time));
    setCurrentTime(clamped);
    if (audio) {
      try {
        audio.currentTime = clamped;
      } catch {
        // Ignore seek before metadata ready
      }
    }
  }, [duration]);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    if (clamped > 0 && isMuted) setIsMuted(false);
  }, [isMuted]);

  const toggleMute = useCallback(() => setIsMuted((m) => !m), []);

  const toggleShuffle = useCallback(() => {
    triggerHaptic('light');
    setShuffle((s) => !s);
  }, []);

  const cycleRepeat = useCallback(() => {
    triggerHaptic('light');
    setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'));
  }, []);

  const openPlayer = useCallback(() => setIsPlayerOpen(true), []);
  const closePlayer = useCallback(() => setIsPlayerOpen(false), []);

  const addToQueue = useCallback((track: Track) => {
    setQueue((prev) => (prev.some((t) => t.id === track.id) ? prev : [...prev, track]));
  }, []);

  // Media Session API for Android lock-screen & notification controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !currentTrack) {
      return;
    }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artistName,
        album: currentTrack.albumTitle,
        artwork: [{ src: currentTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' }],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => togglePlay());
      navigator.mediaSession.setActionHandler('nexttrack', () => playNextRef.current());
      navigator.mediaSession.setActionHandler('previoustrack', () => playPrevRef.current());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') seek(details.seekTime);
      });
    } catch {
      // Ignore unsupported Media Session handlers
    }
  }, [currentTrack, isPlaying, togglePlay, seek]);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        shuffle,
        repeat,
        isPlayerOpen,
        isBuffering,
        playTrack,
        togglePlay,
        playNext,
        playPrevious,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        cycleRepeat,
        openPlayer,
        closePlayer,
        addToQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
