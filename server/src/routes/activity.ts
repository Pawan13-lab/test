import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const activities = await prisma.learningActivity.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return res.json({
      activities: activities.map((a) => ({
        id: a.id,
        type: a.type,
        title: a.title,
        roadmapId: a.roadmapId || undefined,
        roadmapTitle: a.roadmapTitle || undefined,
        nodeId: a.nodeId || undefined,
        nodeTitle: a.nodeTitle || undefined,
        videoId: a.videoId || undefined,
        createdAt: a.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error('[Activity GET error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch activity.' } });
  }
});

export default router;
