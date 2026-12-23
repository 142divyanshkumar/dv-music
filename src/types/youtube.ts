export interface YouTubeTrack {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  durationSec?: number;
  viewCount?: number;
  publishedAt?: string;
}

export interface YouTubeSearchResponse {
  tracks: YouTubeTrack[];
  source: 'api';
}
