import { Router, Request, Response } from 'express';
import { searchVideos, getVideoById } from '../services/youtubeService';

const router = Router();

// Regex for a valid YouTube video ID (exactly 11 URL-safe chars)
const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/**
 * GET /api/youtube/search?q=<query>
 *
 * Search YouTube for educational videos matching the query.
 * Returns a JSON object with the query and an array of video results.
 */
router.get('/search', async (req: Request, res: Response): Promise<void> => {
  const q = (req.query.q as string | undefined)?.trim();

  // --- Validation ---
  if (!q) {
    res.status(400).json({ error: 'Missing required query parameter: q' });
    return;
  }
  if (q.length > 200) {
    res.status(400).json({ error: 'Query is too long (max 200 characters)' });
    return;
  }

  try {
    const results = await searchVideos(q, 20);

    res.json({
      query: q,
      results,
      totalFetched: results.length,
    });
  } catch (err: unknown) {
    const error = err as { response?: { status?: number }; message?: string };

    console.error('[YouTube search error]', error?.message ?? err);

    // YouTube quota exceeded → 403
    if (error?.response?.status === 403) {
      res.status(503).json({
        error: 'quota_exceeded',
        message:
          'Video search is temporarily unavailable due to API quota limits. Please try again later.',
      });
      return;
    }

    // Invalid API key or unauthorized → 401
    if (error?.response?.status === 401) {
      res.status(503).json({
        error: 'not_configured',
        message:
          'The provided API key is invalid or does not have YouTube Data API v3 enabled. Showing demo resources.',
      });
      return;
    }

    // API key not configured
    if (error?.message?.includes('YOUTUBE_API_KEY')) {
      res.status(503).json({
        error: 'not_configured',
        message: 'YouTube API is not configured on this server.',
      });
      return;
    }

    res.status(500).json({
      error: 'internal_error',
      message: 'Unable to load videos. Please try again.',
    });
  }
});

/**
 * GET /api/youtube/video/:videoId
 *
 * Fetch metadata for a single YouTube video.
 * Used by the Video page when a real YouTube ID is detected.
 */
router.get(
  '/video/:videoId',
  async (req: Request, res: Response): Promise<void> => {
    const videoId = (Array.isArray(req.params.videoId) ? req.params.videoId[0] : req.params.videoId) || '';

    // Validate YouTube ID format
    if (!YT_ID_RE.test(videoId)) {
      res.status(400).json({ error: 'Invalid video ID format' });
      return;
    }

    try {
      const video = await getVideoById(videoId);

      if (!video) {
        res.status(404).json({ error: 'Video not found' });
        return;
      }

      res.json(video);
    } catch (err: unknown) {
      const error = err as { response?: { status?: number }; message?: string };

      console.error('[YouTube video fetch error]', error?.message ?? err);

      if (error?.response?.status === 403) {
        res.status(503).json({
          error: 'quota_exceeded',
          message: 'Video search is temporarily unavailable. Please try again later.',
        });
        return;
      }

      if (error?.response?.status === 401) {
        res.status(503).json({
          error: 'not_configured',
          message:
            'The provided API key is invalid or does not have YouTube Data API v3 enabled.',
        });
        return;
      }

      if (error?.message?.includes('YOUTUBE_API_KEY')) {
        res.status(503).json({
          error: 'not_configured',
          message: 'YouTube API is not configured on this server.',
        });
        return;
      }

      res.status(500).json({
        error: 'internal_error',
        message: 'Unable to load video. Please try again.',
      });
    }
  }
);

export default router;
