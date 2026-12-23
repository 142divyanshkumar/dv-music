import type { YouTubeTrack } from '../types/youtube';
import { readStorage, writeStorage } from '../utils/format';

const YT_KEY_STORAGE = 'dv_music_youtube_api_key_v1';
const YT_BASE = 'https://www.googleapis.com/youtube/v3';

export function getEnvYouTubeApiKey(): string {
  const key = (import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined) ?? '';
  if (!key || key.includes('your_youtube_api_key')) return '';
  return key.trim();
}

export function getStoredYouTubeApiKey(): string {
  return readStorage<string>(YT_KEY_STORAGE, '').trim();
}

export function getActiveYouTubeApiKey(): string {
  return getStoredYouTubeApiKey() || getEnvYouTubeApiKey();
}

export function saveStoredYouTubeApiKey(key: string): void {
  writeStorage(YT_KEY_STORAGE, key.trim());
}

export function clearStoredYouTubeApiKey(): void {
  try {
    window.localStorage.removeItem(YT_KEY_STORAGE);
  } catch {
    // Ignore storage errors
  }
}

export function isYouTubeKeyFromEnv(): boolean {
  return Boolean(!getStoredYouTubeApiKey() && getEnvYouTubeApiKey());
}

export function parseIsoDuration(iso: string): number {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(iso);
  if (!match) return 0;
  const hours = Number(match[1] || 0);
  const mins = Number(match[2] || 0);
  const secs = Number(match[3] || 0);
  return hours * 3600 + mins * 60 + secs;
}

export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

export function extractYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const match = /\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/.exec(url.pathname);
      if (match) return match[1];
    }
  } catch {
    return null;
  }
  return null;
}

interface RawSearchItem {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    channelTitle?: string;
    publishedAt?: string;
    thumbnails?: {
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

interface RawVideoItem {
  id?: string;
  snippet?: RawSearchItem['snippet'];
  contentDetails?: { duration?: string };
  statistics?: { viewCount?: string };
}

function getFriendlyApiError(status: number, reason?: string, message?: string): string {
  if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') {
    return 'YouTube API daily free quota (10,000 units) is exhausted for today. Try again tomorrow or paste a direct YouTube link.';
  }
  if (reason === 'keyInvalid' || status === 400) {
    return 'Invalid YouTube API key. Please check your key in Settings.';
  }
  if (status === 403) {
    return 'YouTube Data API v3 is not enabled for this key or access is restricted.';
  }
  if (message) return message;
  return `YouTube API request failed (HTTP ${status}).`;
}

async function parseError(res: Response): Promise<never> {
  let reason: string | undefined;
  let message: string | undefined;
  try {
    const body = (await res.json()) as {
      error?: { message?: string; errors?: Array<{ reason?: string }> };
    };
    reason = body.error?.errors?.[0]?.reason;
    message = body.error?.message;
  } catch {
    // Fallback to HTTP status message
  }
  throw new Error(getFriendlyApiError(res.status, reason, message));
}

function pickThumbnail(thumbnails?: NonNullable<RawSearchItem['snippet']>['thumbnails'], videoId?: string): string {
  return (
    thumbnails?.high?.url ||
    thumbnails?.medium?.url ||
    thumbnails?.default?.url ||
    (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '/artwork/midnight-pulse.jpg')
  );
}

/**
 * Fetches trending music videos using YouTube Data API v3 (costs only 1 quota unit).
 */
export async function fetchTrendingYouTubeMusic(
  apiKey: string,
  regionCode = 'IN',
  maxResults = 12
): Promise<YouTubeTrack[]> {
  const key = apiKey.trim();
  if (!key) throw new Error('YouTube API key required.');

  const url = new URL(`${YT_BASE}/videos`);
  url.searchParams.set('part', 'snippet,contentDetails,statistics');
  url.searchParams.set('chart', 'mostPopular');
  url.searchParams.set('videoCategoryId', '10'); // Music category
  url.searchParams.set('regionCode', regionCode);
  url.searchParams.set('maxResults', String(maxResults));
  url.searchParams.set('key', key);

  const res = await fetch(url.toString());
  if (!res.ok) await parseError(res);
  const data = (await res.json()) as { items?: RawVideoItem[] };

  return (data.items || [])
    .filter((item): item is RawVideoItem & { id: string } => Boolean(item.id))
    .map((item) => ({
      videoId: item.id,
      title: decodeHtmlEntities(item.snippet?.title || 'Untitled Track'),
      channelTitle: decodeHtmlEntities(item.snippet?.channelTitle || 'YouTube Artist'),
      thumbnailUrl: pickThumbnail(item.snippet?.thumbnails, item.id),
      durationSec: item.contentDetails?.duration
        ? parseIsoDuration(item.contentDetails.duration)
        : undefined,
      viewCount: item.statistics?.viewCount ? Number(item.statistics.viewCount) : undefined,
      publishedAt: item.snippet?.publishedAt,
    }));
}

/**
 * Searches embeddable music videos via official YouTube Data API v3.
 * Search costs 100 quota units; duration enrichment costs 1 quota unit.
 */
export async function searchYouTubeMusic(
  query: string,
  apiKey: string,
  maxResults = 12
): Promise<YouTubeTrack[]> {
  const cleanQuery = query.trim();
  const key = apiKey.trim();
  if (!cleanQuery) return [];
  if (!key) throw new Error('Please add your free YouTube Data API v3 key in Settings first.');

  const searchUrl = new URL(`${YT_BASE}/search`);
  searchUrl.searchParams.set('part', 'snippet');
  searchUrl.searchParams.set('type', 'video');
  searchUrl.searchParams.set('videoCategoryId', '10'); // Music category
  searchUrl.searchParams.set('videoEmbeddable', 'true');
  searchUrl.searchParams.set('safeSearch', 'moderate');
  searchUrl.searchParams.set('maxResults', String(maxResults));
  searchUrl.searchParams.set('q', cleanQuery);
  searchUrl.searchParams.set('key', key);

  const res = await fetch(searchUrl.toString());
  if (!res.ok) await parseError(res);
  const data = (await res.json()) as { items?: RawSearchItem[] };

  const baseTracks: YouTubeTrack[] = (data.items || [])
    .filter((item) => Boolean(item.id?.videoId))
    .map((item) => {
      const vid = item.id!.videoId!;
      return {
        videoId: vid,
        title: decodeHtmlEntities(item.snippet?.title || 'Untitled Track'),
        channelTitle: decodeHtmlEntities(item.snippet?.channelTitle || 'YouTube'),
        thumbnailUrl: pickThumbnail(item.snippet?.thumbnails, vid),
        publishedAt: item.snippet?.publishedAt,
      };
    });

  if (baseTracks.length === 0) return [];

  // Enrich with exact durations & view counts (only 1 extra quota unit)
  try {
    const detailsUrl = new URL(`${YT_BASE}/videos`);
    detailsUrl.searchParams.set('part', 'contentDetails,statistics');
    detailsUrl.searchParams.set('id', baseTracks.map((t) => t.videoId).join(','));
    detailsUrl.searchParams.set('key', key);

    const detailsRes = await fetch(detailsUrl.toString());
    if (detailsRes.ok) {
      const detailsData = (await detailsRes.json()) as { items?: RawVideoItem[] };
      const map = new Map<string, { durationSec?: number; viewCount?: number }>();
      for (const item of detailsData.items || []) {
        if (!item.id) continue;
        map.set(item.id, {
          durationSec: item.contentDetails?.duration
            ? parseIsoDuration(item.contentDetails.duration)
            : undefined,
          viewCount: item.statistics?.viewCount ? Number(item.statistics.viewCount) : undefined,
        });
      }
      return baseTracks.map((t) => ({ ...t, ...(map.get(t.videoId) || {}) }));
    }
  } catch {
    // Non-fatal: still return search results without duration metadata
  }

  return baseTracks;
}
