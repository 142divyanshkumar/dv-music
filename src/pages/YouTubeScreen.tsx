import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Clock,
  Heart,
  KeyRound,
  Link2,
  Loader2,
  Play,
  Search,
  Settings,
  Trash2,
} from 'lucide-react';
import { YouTubeIcon } from '../components/ui/YouTubeIcon';
import { useYouTube } from '../context/YouTubeContext';
import {
  extractYouTubeVideoId,
  fetchTrendingYouTubeMusic,
  searchYouTubeMusic,
} from '../services/youtubeService';
import type { YouTubeTrack } from '../types/youtube';
import { formatDuration, formatListeners } from '../utils/format';

const QUICK_CHIPS = [
  'Trending India',
  'Hindi Hits 2026',
  'Punjabi Songs',
  'Lo-Fi Hindi',
  'English Pop',
  'Workout Beats',
  'Arijit Singh',
];

type Tab = 'discover' | 'liked' | 'recent';

export const YouTubeScreen: React.FC = () => {
  const [params] = useSearchParams();
  const initialQuery = params.get('q') || '';
  const {
    apiKey,
    keyFromEnv,
    setApiKey,
    playVideo,
    likedVideos,
    recentVideos,
    isLikedVideo,
    toggleLikeVideo,
    clearRecentVideos,
  } = useYouTube();

  const [tab, setTab] = useState<Tab>('discover');
  const [query, setQuery] = useState(initialQuery);
  const [directUrl, setDirectUrl] = useState('');
  const [directError, setDirectError] = useState('');
  const [tracks, setTracks] = useState<YouTubeTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [showKeySetup, setShowKeySetup] = useState(false);
  const [activeLabel, setActiveLabel] = useState('Trending Music India');

  const runTrending = async (keyToUse: string) => {
    if (!keyToUse) return;
    setLoading(true);
    setError('');
    setActiveLabel('Trending Music India');
    try {
      const items = await fetchTrendingYouTubeMusic(keyToUse, 'IN', 12);
      setTracks(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load trending YouTube music.');
    } finally {
      setLoading(false);
    }
  };

  const runSearch = async (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) {
      await runTrending(apiKey);
      return;
    }
    if (cleaned.toLowerCase() === 'trending india') {
      await runTrending(apiKey);
      return;
    }
    if (!apiKey) {
      setShowKeySetup(true);
      setError('Add your free YouTube Data API v3 key below to search YouTube songs.');
      return;
    }
    setLoading(true);
    setError('');
    setActiveLabel(`Results for "${cleaned}"`);
    setTab('discover');
    try {
      const items = await searchYouTubeMusic(cleaned, apiKey, 12);
      setTracks(items);
      if (items.length === 0) setError('No embeddable music videos matched that search.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'YouTube search failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      if (apiKey) runSearch(initialQuery);
    } else if (apiKey) {
      runTrending(apiKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  const handleDirectPlay = (e: React.FormEvent) => {
    e.preventDefault();
    setDirectError('');
    const videoId = extractYouTubeVideoId(directUrl);
    if (!videoId) {
      setDirectError('Paste a valid YouTube link (youtube.com/watch?v=... or youtu.be/...) or 11-character video ID.');
      return;
    }
    const track: YouTubeTrack = {
      videoId,
      title: `YouTube Track (${videoId})`,
      channelTitle: 'YouTube',
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };
    playVideo(track, [track, ...recentVideos.filter((v) => v.videoId !== videoId)]);
    setDirectUrl('');
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setApiKey(keyInput.trim());
    setKeyInput('');
    setShowKeySetup(false);
    setError('');
  };

  const listToRender =
    tab === 'liked' ? likedVideos : tab === 'recent' ? recentVideos : tracks;

  return (
    <div className="animate-dv-enter space-y-6">
      <header className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-400">
              <YouTubeIcon className="h-4 w-4" />
              <span>Online Songs</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
              YouTube Music
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowKeySetup((v) => !v)}
              aria-label="YouTube API key settings"
              className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                apiKey ? 'bg-purple-600/20 text-[#C084FC]' : 'bg-white/[0.06] text-[#E5E7EB]'
              }`}
            >
              <KeyRound className="h-4 w-4" />
            </button>
            <Link
              to="/settings"
              aria-label="Settings"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-[#E5E7EB] hover:bg-white/10"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Search form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Hindi, Punjabi, English songs..."
              aria-label="Search YouTube songs"
              className="w-full rounded-2xl border border-white/10 bg-[#151026] py-3.5 pl-11 pr-4 text-sm text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="dv-btn-primary shrink-0 rounded-2xl px-5 text-sm font-bold disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
          </button>
        </form>

        {/* Quick chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQuery(chip === 'Trending India' ? '' : chip);
                runSearch(chip);
              }}
              className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#D1D5DB] transition hover:border-[#A855F7]/50 hover:text-white"
            >
              {chip}
            </button>
          ))}
        </div>
      </header>

      {/* API Key setup card */}
      {(!apiKey || showKeySetup) && (
        <section className="dv-surface space-y-3 rounded-3xl p-5 border border-purple-500/25">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600/20 text-[#C084FC]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-white">
                {apiKey
                  ? keyFromEnv
                    ? 'YouTube API Key Active (from Build Secret)'
                    : 'YouTube API Key Saved on Device'
                  : 'Connect Free YouTube Data API v3 Key'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                Free quota: <strong>10,000 units/day</strong> (₹0). Create a key in Google Cloud Console → enable <strong>YouTube Data API v3</strong> → paste below (stored only on this device).
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveKey} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Paste AIza... YouTube Data API v3 key"
              aria-label="YouTube API key"
              className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!keyInput.trim()}
              className="dv-btn-primary rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-45"
            >
              Save Key
            </button>
          </form>
        </section>
      )}

      {/* Play any YouTube URL/ID immediately (works even without API key) */}
      <form onSubmit={handleDirectPlay} className="dv-surface space-y-2.5 rounded-2xl p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#D1D5DB]">
          <Link2 className="h-4 w-4 text-[#C084FC]" />
          <span>Play directly from YouTube link (no API key needed)</span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={directUrl}
            onChange={(e) => setDirectUrl(e.target.value)}
            placeholder="https://youtu.be/... or YouTube video ID"
            aria-label="YouTube URL or video ID"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Play YouTube link"
            className="shrink-0 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
          >
            Play
          </button>
        </div>
        {directError && <p className="text-[11px] text-rose-300">{directError}</p>}
      </form>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          {[
            { id: 'discover' as const, label: 'Discover' },
            { id: 'liked' as const, label: `Liked (${likedVideos.length})` },
            { id: 'recent' as const, label: `Recent (${recentVideos.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-[#9333EA] text-white'
                  : 'bg-white/[0.06] text-[#9CA3AF] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'recent' && recentVideos.length > 0 && (
          <button
            type="button"
            onClick={clearRecentVideos}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#9CA3AF] hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Results list */}
      <section className="space-y-3">
        {tab === 'discover' && tracks.length > 0 && (
          <h2 className="font-display text-base font-bold text-white">{activeLabel}</h2>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#9CA3AF]">
            <Loader2 className="h-5 w-5 animate-spin text-[#C084FC]" />
            <span>Loading YouTube music...</span>
          </div>
        ) : listToRender.length === 0 ? (
          <div className="dv-surface rounded-3xl px-6 py-12 text-center">
            {tab === 'liked' ? (
              <Heart className="mx-auto mb-3 h-8 w-8 text-[#6B7280]" />
            ) : tab === 'recent' ? (
              <Clock className="mx-auto mb-3 h-8 w-8 text-[#6B7280]" />
            ) : (
              <YouTubeIcon className="mx-auto mb-3 h-8 w-8 text-[#6B7280]" />
            )}
            <p className="font-display text-sm font-semibold text-white">
              {tab === 'liked'
                ? 'No liked YouTube songs yet'
                : tab === 'recent'
                  ? 'No recent YouTube plays yet'
                  : 'Search any song or paste a YouTube link'}
            </p>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              {tab === 'discover' && !apiKey
                ? 'Use the direct YouTube link box above anytime, or add your free API key for search & trending charts.'
                : 'Tap any track to stream via the official YouTube embedded player.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {listToRender.map((item) => {
              const liked = isLikedVideo(item.videoId);
              return (
                <div
                  key={item.videoId}
                  className="group flex items-center gap-3 rounded-2xl bg-[#140F24]/90 p-2 ring-1 ring-white/[0.06] transition hover:bg-[#1E1638]"
                >
                  <button
                    type="button"
                    onClick={() => playVideo(item, listToRender)}
                    className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-black"
                    aria-label={`Play ${item.title}`}
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-90 transition group-hover:bg-black/50">
                      <Play className="h-5 w-5 fill-white text-white" />
                    </span>
                    {item.durationSec ? (
                      <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                        {formatDuration(item.durationSec)}
                      </span>
                    ) : null}
                  </button>

                  <button
                    type="button"
                    onClick={() => playVideo(item, listToRender)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="line-clamp-2 text-xs font-semibold leading-snug text-white sm:text-sm">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#9CA3AF]">
                      {item.channelTitle}
                      {item.viewCount ? ` • ${formatListeners(item.viewCount)} views` : ''}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleLikeVideo(item)}
                    aria-label={liked ? `Unlike ${item.title}` : `Like ${item.title}`}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/5 ${
                      liked ? 'text-[#A855F7]' : 'text-[#6B7280] hover:text-white'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${liked ? 'fill-[#A855F7]' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
