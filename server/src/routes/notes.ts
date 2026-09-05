import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// ─── GET /api/notes ────────────────────────────────────────────────────────────
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { videoId, roadmapId, nodeId, search } = req.query;

    const whereClause: any = { userId };
    if (videoId) whereClause.videoId = String(videoId);
    if (roadmapId) whereClause.roadmapId = String(roadmapId);
    if (nodeId) whereClause.nodeId = String(nodeId);
    if (search && typeof search === 'string') {
      whereClause.content = { contains: search, mode: 'insensitive' };
    }

    const notes = await prisma.note.findMany({
      where: whereClause,
      orderBy: { updatedAt: 'desc' },
    });

    const formatted = notes.map((n) => ({
      id: n.id,
      videoId: n.videoId || undefined,
      videoTitle: n.videoTitle || undefined,
      roadmapId: n.roadmapId || undefined,
      roadmapTitle: n.roadmapTitle || undefined,
      nodeId: n.nodeId || undefined,
      nodeTitle: n.nodeTitle || undefined,
      content: n.content,
      isReflection: n.isReflection,
      createdAt: n.createdAt.toISOString(),
      updatedAt: n.updatedAt.toISOString(),
    }));

    return res.json({ notes: formatted });
  } catch (err) {
    console.error('[Notes GET error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch notes.' } });
  }
});

// ─── POST /api/notes ───────────────────────────────────────────────────────────
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { videoId, videoTitle, roadmapId, roadmapTitle, nodeId, nodeTitle, content, isReflection = false } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Note content cannot be empty.' } });
    }

    const note = await prisma.note.create({
      data: {
        userId,
        videoId: videoId || null,
        videoTitle: videoTitle || null,
        roadmapId: roadmapId || null,
        roadmapTitle: roadmapTitle || null,
        nodeId: nodeId || null,
        nodeTitle: nodeTitle || null,
        content: content.trim(),
        isReflection: Boolean(isReflection),
      },
    });

    // Log activity
    await prisma.learningActivity.create({
      data: {
        userId,
        type: 'NOTE_CREATED',
        title: isReflection ? `Saved reflection on "${nodeTitle || videoTitle || 'lesson'}"` : `Created study note on "${nodeTitle || videoTitle || 'lesson'}"`,
        roadmapId: roadmapId || null,
        roadmapTitle: roadmapTitle || null,
        nodeId: nodeId || null,
        nodeTitle: nodeTitle || null,
        videoId: videoId || null,
      },
    }).catch(() => {});

    return res.status(201).json({
      note: {
        id: note.id,
        videoId: note.videoId || undefined,
        videoTitle: note.videoTitle || undefined,
        roadmapId: note.roadmapId || undefined,
        roadmapTitle: note.roadmapTitle || undefined,
        nodeId: note.nodeId || undefined,
        nodeTitle: note.nodeTitle || undefined,
        content: note.content,
        isReflection: note.isReflection,
        createdAt: note.createdAt.toISOString(),
        updatedAt: note.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error('[Notes POST error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to create note.' } });
  }
});

// ─── PUT /api/notes/:id ────────────────────────────────────────────────────────
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const { content } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Note content cannot be empty.' } });
    }

    const existing = await prisma.note.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Note not found.' } });
    }

    if (existing.userId !== userId) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You do not have permission to modify this note.' } });
    }

    const updated = await prisma.note.update({
      where: { id },
      data: { content: content.trim() },
    });

    return res.json({
      note: {
        id: updated.id,
        videoId: updated.videoId || undefined,
        videoTitle: updated.videoTitle || undefined,
        roadmapId: updated.roadmapId || undefined,
        roadmapTitle: updated.roadmapTitle || undefined,
        nodeId: updated.nodeId || undefined,
        nodeTitle: updated.nodeTitle || undefined,
        content: updated.content,
        isReflection: updated.isReflection,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error('[Notes PUT error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to update note.' } });
  }
});

// ─── DELETE /api/notes/:id ─────────────────────────────────────────────────────
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;

    const existing = await prisma.note.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Note not found.' } });
    }

    if (existing.userId !== userId) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You do not have permission to delete this note.' } });
    }

    await prisma.note.delete({
      where: { id },
    });

    return res.json({ message: 'Note deleted successfully.' });
  } catch (err) {
    console.error('[Notes DELETE error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to delete note.' } });
  }
});

export default router;
