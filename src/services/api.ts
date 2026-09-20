import { YouTubeVideoResult } from '../types';
import { mockVideos } from '../data/mockData';
import { API_ROOT } from './apiConfig';

const API_BASE = `${API_ROOT}/youtube`;

/** Error codes the backend can return. */
type ApiErrorCode = 'quota_exceeded' | 'not_configured' | 'internal_error';

export interface ApiError {
  code: ApiErrorCode | 'network_error' | 'unknown';
  message: string;
  /** If true, the caller should fall back to mock data and show a banner. */
  useMockFallback: boolean;
}

interface SearchResponseBody {
  query: string;
  results: YouTubeVideoResult[];
  totalFetched: number;
}

/**
 * Search the LearnPath backend for YouTube educational videos.
 *
 * Falls back to filtered mock data if the backend is unreachable or
 * the API is not configured, and includes an `ApiError` describing the issue.
 */
export async function searchYouTube(
  query: string
): Promise<{ results: YouTubeVideoResult[]; error: ApiError | null }> {
  try {
    const res = await fetch(
      `${API_BASE}/search?q=${encodeURIComponent(query)}`,
      { headers: { Accept: 'application/json' } }
    );

    const body = await res.json();

    if (!res.ok) {
      const code: ApiErrorCode = body.error ?? 'internal_error';
      const useMockFallback = code === 'not_configured' || code === 'quota_exceeded';
      return {
        results: useMockFallback ? getMockFallback(query) : [],
        error: {
          code,
          message: body.message ?? 'Unable to load videos.',
          useMockFallback,
        },
      };
    }

    const data = body as SearchResponseBody;
    return { results: data.results, error: null };
  } catch {
    // Network error — backend is down or unreachable
    return {
      results: getMockFallback(query),
      error: {
        code: 'network_error',
        message:
          'The video service is unavailable. Start the backend with `cd server && npm run dev` to search live YouTube videos.',
        useMockFallback: true,
      },
    };
  }
}

/**
 * Fetch metadata for a single YouTube video from the LearnPath backend.
 * Returns null on any error.
 */
export async function fetchYouTubeVideo(
  videoId: string
): Promise<{ result: YouTubeVideoResult | null; error: ApiError | null }> {
  try {
    const res = await fetch(`${API_BASE}/video/${videoId}`, {
      headers: { Accept: 'application/json' },
    });

    if (res.status === 404) {
      return { result: null, error: null };
    }

    const body = await res.json();

    if (!res.ok) {
      const code: ApiErrorCode = body.error ?? 'internal_error';
      return {
        result: null,
        error: {
          code,
          message: body.message ?? 'Unable to load video.',
          useMockFallback: false,
        },
      };
    }

    return { result: body as YouTubeVideoResult, error: null };
  } catch {
    return {
      result: null,
      error: {
        code: 'network_error',
        message: 'Unable to reach the video service. Please check your connection.',
        useMockFallback: false,
      },
    };
  }
}

/**
 * Check whether the backend server is reachable and configured.
 * Used on page load to decide whether to show the API banner.
 */
export async function checkBackendHealth(): Promise<{
  reachable: boolean;
  youtubeConfigured: boolean;
}> {
  try {
    const res = await fetch('/api/health', { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return { reachable: true, youtubeConfigured: false };
    const body = await res.json();
    return { reachable: true, youtubeConfigured: body.youtubeConfigured === true };
  } catch {
    return { reachable: false, youtubeConfigured: false };
  }
}

/**
 * Convert Phase 1 mock Video objects to the YouTubeVideoResult shape
 * so the same VideoCard component can render them during mock/fallback mode.
 */
function getMockFallback(query: string): YouTubeVideoResult[] {
  const q = query.toLowerCase();
  const filtered = q
    ? mockVideos.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.topic.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q)
      )
    : mockVideos;

  return (filtered.length > 0 ? filtered : mockVideos).map((v) => ({
    id: v.id,
    title: v.title,
    channel: v.channel,
    channelId: '',
    thumbnail: v.thumbnail,
    description: v.description,
    publishedAt: '2024-01-01T00:00:00Z',
    duration: v.duration,
    durationSeconds: v.durationSeconds,
    topic: v.topic,
  }));
}
