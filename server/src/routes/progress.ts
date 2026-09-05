import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// ─── GET /api/progress ─────────────────────────────────────────────────────────
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;

    const [videoCompletions, nodeProgressList, recentActivities] = await Promise.all([
      prisma.videoProgress.findMany({
        where: { userId },
        select: { videoId: true },
      }),
      prisma.nodeProgress.findMany({
        where: { userId },
      }),
      prisma.learningActivity.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const completedVideos = videoCompletions.map((v) => v.videoId);
    const manualCompletedNodes = nodeProgressList
      .filter((n) => n.status === 'COMPLETED')
      .map((n) => n.nodeId);
    const inProgressNodes = nodeProgressList
      .filter((n) => n.status === 'IN_PROGRESS')
      .map((n) => n.nodeId);

    const recentlyLearned = recentActivities.map((a) => ({
      id: a.id,
      type: a.type === 'VIDEO_COMPLETED' ? 'video' : 'node',
      title: a.title,
      roadmapId: a.roadmapId || undefined,
      roadmapTitle: a.roadmapTitle || undefined,
      nodeId: a.nodeId || undefined,
      nodeTitle: a.nodeTitle || undefined,
      completedAt: a.createdAt.toISOString(),
    }));

    return res.json({
      progress: {
        completedVideos,
        manualCompletedNodes,
        inProgressNodes,
        recentlyLearned,
      },
    });
  } catch (err) {
    console.error('[Progress GET error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch progress.' } });
  }
});

// ─── POST /api/progress/video/complete ─────────────────────────────────────────
router.post('/video/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { videoId, roadmapId, roadmapTitle, nodeId, nodeTitle } = req.body;

    if (!videoId) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'videoId is required.' } });
    }

    await prisma.videoProgress.upsert({
      where: { userId_videoId: { userId, videoId } },
      update: { completedAt: new Date() },
      create: { userId, videoId },
    });

    await prisma.learningActivity.create({
      data: {
        userId,
        type: 'VIDEO_COMPLETED',
        title: `Completed video "${videoId}"`,
        roadmapId: roadmapId || null,
        roadmapTitle: roadmapTitle || null,
        nodeId: nodeId || null,
        nodeTitle: nodeTitle || null,
        videoId,
      },
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('[Progress video complete error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to record video completion.' } });
  }
});

// ─── POST /api/progress/node/start ─────────────────────────────────────────────
router.post('/node/start', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { roadmapId, nodeId } = req.body;

    if (!roadmapId || !nodeId) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'roadmapId and nodeId are required.' } });
    }

    const record = await prisma.nodeProgress.upsert({
      where: { userId_nodeId: { userId, nodeId } },
      update: {
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
      create: {
        userId,
        roadmapId,
        nodeId,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });

    return res.json({ progress: record });
  } catch (err) {
    console.error('[Progress node start error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to start node.' } });
  }
});

// ─── POST /api/progress/node/complete ──────────────────────────────────────────
router.post('/node/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { roadmapId, nodeId, nodeTitle, roadmapTitle } = req.body;

    if (!roadmapId || !nodeId) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'roadmapId and nodeId are required.' } });
    }

    const record = await prisma.nodeProgress.upsert({
      where: { userId_nodeId: { userId, nodeId } },
      update: {
        status: 'COMPLETED',
        progress: 100,
        completedAt: new Date(),
      },
      create: {
        userId,
        roadmapId,
        nodeId,
        status: 'COMPLETED',
        progress: 100,
        completedAt: new Date(),
      },
    });

    await prisma.learningActivity.create({
      data: {
        userId,
        type: 'NODE_COMPLETED',
        title: `Completed node "${nodeTitle || nodeId}"`,
        roadmapId,
        roadmapTitle: roadmapTitle || null,
        nodeId,
        nodeTitle: nodeTitle || null,
      },
    });

    return res.json({ progress: record });
  } catch (err) {
    console.error('[Progress node complete error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to complete node.' } });
  }
});

// ─── POST /api/progress/roadmap/:id/reset ──────────────────────────────────────
router.post('/roadmap/:id/reset', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const roadmapId = req.params.id as string;

    await prisma.nodeProgress.deleteMany({
      where: { userId, roadmapId },
    });

    return res.json({ message: 'Roadmap progress reset successfully.' });
  } catch (err) {
    console.error('[Progress reset error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to reset roadmap progress.' } });
  }
});

export default router;
