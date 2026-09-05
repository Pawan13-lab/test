import axios from 'axios';
import { YouTubeVideoResult, YTSearchItem, YTVideoItem } from '../types';

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

/**
 * Parse an ISO 8601 duration string (e.g. "PT1H2M3S") into total seconds.
 */
function parseDurationSeconds(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Format total seconds into a human-readable duration string.
 * e.g. 3742 → "1:02:22", 1122 → "18:42"
 */
function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
}

/**
 * Extract the best available thumbnail URL from a YouTube thumbnails object.
 */
function bestThumbnail(
  thumbnails: YTVideoItem['snippet']['thumbnails']
): string {
  return (
    thumbnails.maxres?.url ||
    thumbnails.high?.url ||
    thumbnails.medium?.url ||
    thumbnails.default?.url ||
    ''
  );
}

/**
 * Normalize a raw YTVideoItem into the clean YouTubeVideoResult shape.
 */
function normalizeVideo(
  item: YTVideoItem,
  topic: string
): YouTubeVideoResult {
  const durationSeconds = parseDurationSeconds(item.contentDetails.duration);
  return {
    id: item.id,
    title: item.snippet.title,
    channel: item.snippet.channelTitle,
    channelId: item.snippet.channelId,
    thumbnail: bestThumbnail(item.snippet.thumbnails),
    description: item.snippet.description.slice(0, 300),
    publishedAt: item.snippet.publishedAt,
    duration: formatDuration(durationSeconds),
    durationSeconds,
    topic,
  };
}

/**
 * Search YouTube for educational videos matching a query.
 * Filters out Shorts (videos shorter than 90 seconds).
 *
 * @param query - The search term (e.g. "control systems laplace transform")
 * @param maxResults - Number of search results to request (default 20)
 * @returns Array of normalized video results, Shorts excluded
 */
export async function searchVideos(
  query: string,
  maxResults = 20
): Promise<YouTubeVideoResult[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY is not configured');
  }

  // Step 1: Search for video IDs
  const searchResp = await axios.get<{
    items: YTSearchItem[];
  }>(`${YT_BASE}/search`, {
    params: {
      part: 'snippet',
      type: 'video',
      q: query,
      maxResults,
      relevanceLanguage: 'en',
      safeSearch: 'strict',
      key: apiKey,
    },
    timeout: 10_000,
  });

  const searchItems = searchResp.data.items ?? [];
  if (searchItems.length === 0) return [];

  const videoIds = searchItems.map((item) => item.id.videoId).join(',');

  // Step 2: Fetch full video details (duration + full snippet) in one batch call
  const videosResp = await axios.get<{
    items: YTVideoItem[];
  }>(`${YT_BASE}/videos`, {
    params: {
      part: 'contentDetails,snippet',
      id: videoIds,
      key: apiKey,
    },
    timeout: 10_000,
  });

  const videoItems = videosResp.data.items ?? [];

  // Step 3: Normalize, then filter out Shorts (< 90 seconds)
  // This robustly removes vertical short-form content without relying on
  // #Shorts hashtags in titles (which are inconsistently used).
  const results = videoItems
    .map((item) => normalizeVideo(item, query))
    .filter((v) => v.durationSeconds >= 90);

  return results;
}

/**
 * Fetch details for a single YouTube video by its ID.
 *
 * @param videoId - 11-character YouTube video ID
 * @returns Normalized video result or null if not found
 */
export async function getVideoById(
  videoId: string
): Promise<YouTubeVideoResult | null> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY is not configured');
  }

  const resp = await axios.get<{ items: YTVideoItem[] }>(`${YT_BASE}/videos`, {
    params: {
      part: 'contentDetails,snippet',
      id: videoId,
      key: apiKey,
    },
    timeout: 10_000,
  });

  const items = resp.data.items ?? [];
  if (items.length === 0) return null;

  return normalizeVideo(items[0], 'YouTube');
}
