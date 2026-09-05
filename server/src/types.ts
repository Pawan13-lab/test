/** Normalized video shape returned to the frontend. */
export interface YouTubeVideoResult {
  id: string;           // YouTube video ID (11-char alphanumeric)
  title: string;
  channel: string;
  channelId: string;
  thumbnail: string;    // maxres → high → medium fallback
  description: string;  // snippet, truncated to 300 chars
  publishedAt: string;  // ISO 8601 date string
  duration: string;     // Human-readable: "18:42" or "1:02:15"
  durationSeconds: number;
  topic: string;        // derived from the search query
}

export interface SearchResponse {
  query: string;
  results: YouTubeVideoResult[];
  totalFetched: number;
}

/** Raw shapes from the YouTube Data API v3 (partial — only what we use). */
export interface YTSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    channelTitle: string;
    channelId: string;
    description: string;
    publishedAt: string;
    thumbnails: {
      maxres?: { url: string };
      high?: { url: string };
      medium?: { url: string };
      default?: { url: string };
    };
  };
}

export interface YTVideoItem {
  id: string;
  snippet: {
    title: string;
    channelTitle: string;
    channelId: string;
    description: string;
    publishedAt: string;
    thumbnails: {
      maxres?: { url: string };
      high?: { url: string };
      medium?: { url: string };
      default?: { url: string };
    };
  };
  contentDetails: {
    duration: string; // ISO 8601 duration: "PT18M42S"
  };
}
