import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// ─── GET /api/roadmaps ─────────────────────────────────────────────────────────
// Returns all roadmaps owned by the authenticated user
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const roadmaps = await prisma.roadmap.findMany({
      where: { userId: req.user!.id },
      include: {
        nodes: {
          orderBy: { order: 'asc' },
          include: {
            videos: { orderBy: { order: 'asc' } },
            prerequisites: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const formatted = roadmaps.map((rm) => ({
      id: rm.id,
      title: rm.title,
      category: rm.category,
      description: rm.description,
      source: rm.source as 'manual' | 'ai',
      aiGenerationPrompt: rm.aiGenerationPrompt || undefined,
      isCustom: rm.isCustom,
      createdAt: rm.createdAt.toISOString(),
      updatedAt: rm.updatedAt.toISOString(),
      nodes: rm.nodes.map((n) => ({
        id: n.id,
        title: n.title,
        subtitle: n.subtitle || undefined,
        description: n.description || undefined,
        difficulty: n.difficulty as 'Beginner' | 'Intermediate' | 'Advanced',
        estimatedMinutes: n.estimatedMinutes,
        order: n.order,
        keyTakeaways: (() => {
          try { return JSON.parse(n.keyTakeaways); } catch { return []; }
        })(),
        prerequisites: n.prerequisites.map((p) => p.prerequisiteNodeId),
        videos: n.videos.map((v) => ({
          id: v.youtubeVideoId,
          title: v.title,
          channel: v.channelTitle || '',
          thumbnail: v.thumbnailUrl || '',
          duration: v.duration || 'Lesson',
          durationSeconds: v.durationSeconds,
          topic: rm.category,
        })),
        status: 'available',
        progress: 0,
      })),
    }));

    return res.json({ roadmaps: formatted });
  } catch (err) {
    console.error('[Roadmaps GET error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch roadmaps.' } });
  }
});

// ─── GET /api/roadmaps/:id ─────────────────────────────────────────────────────
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const roadmap = (await prisma.roadmap.findUnique({
      where: { id },
      include: {
        nodes: {
          orderBy: { order: 'asc' },
          include: {
            videos: { orderBy: { order: 'asc' } },
            prerequisites: true,
          },
        },
      },
    })) as any;

    if (!roadmap) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Roadmap not found.' } });
    }

    // Ownership check
    if (roadmap.userId !== req.user!.id) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You do not have permission to view this roadmap.' } });
    }

    return res.json({
      roadmap: {
        id: roadmap.id,
        title: roadmap.title,
        category: roadmap.category,
        description: roadmap.description,
        source: roadmap.source,
        aiGenerationPrompt: roadmap.aiGenerationPrompt,
        isCustom: roadmap.isCustom,
        createdAt: roadmap.createdAt.toISOString(),
        updatedAt: roadmap.updatedAt.toISOString(),
        nodes: roadmap.nodes.map((n: any) => ({
          id: n.id,
          title: n.title,
          subtitle: n.subtitle || undefined,
          description: n.description || undefined,
          difficulty: n.difficulty,
          estimatedMinutes: n.estimatedMinutes,
          order: n.order,
          keyTakeaways: (() => {
            try { return JSON.parse(n.keyTakeaways); } catch { return []; }
          })(),
          prerequisites: n.prerequisites.map((p: any) => p.prerequisiteNodeId),
          videos: n.videos.map((v: any) => ({
            id: v.youtubeVideoId,
            title: v.title,
            channel: v.channelTitle || '',
            thumbnail: v.thumbnailUrl || '',
            duration: v.duration || 'Lesson',
            durationSeconds: v.durationSeconds,
            topic: roadmap.category,
          })),
        })),
      },
    });
  } catch (err) {
    console.error('[Roadmap GET :id error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch roadmap.' } });
  }
});

// ─── POST /api/roadmaps ────────────────────────────────────────────────────────
// Transactionally create roadmap, nodes, and prerequisites
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { title, description, category = 'General', nodes = [], source = 'manual', aiGenerationPrompt } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Roadmap title is required.' } });
    }

    const userId = req.user!.id;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Roadmap
      const rm = await tx.roadmap.create({
        data: {
          userId,
          title: title.trim(),
          description: description?.trim() || '',
          category: category?.trim() || 'General',
          source: source === 'ai' ? 'ai' : 'manual',
          aiGenerationPrompt: aiGenerationPrompt ? String(aiGenerationPrompt) : null,
          isCustom: true,
        },
      });

      // 2. Map of node index/tempId to real DB id
      const idMap = new Map<string, string>();

      // 3. Create Nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const createdNode = await tx.roadmapNode.create({
          data: {
            roadmapId: rm.id,
            title: n.title?.trim() || `Node ${i + 1}`,
            subtitle: n.subtitle?.trim() || null,
            description: n.description?.trim() || null,
            difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(n.difficulty) ? n.difficulty : 'Beginner',
            estimatedMinutes: Number(n.estimatedMinutes) || 30,
            order: i,
            keyTakeaways: JSON.stringify(Array.isArray(n.keyTakeaways) ? n.keyTakeaways : []),
          },
        });

        if (n.id) idMap.set(n.id, createdNode.id);
        idMap.set(String(i), createdNode.id);

        // Add videos attached to this node
        if (Array.isArray(n.videos)) {
          for (let vIdx = 0; vIdx < n.videos.length; vIdx++) {
            const v = n.videos[vIdx];
            if (v && (v.id || v.youtubeVideoId)) {
              await tx.nodeVideo.create({
                data: {
                  nodeId: createdNode.id,
                  youtubeVideoId: v.id || v.youtubeVideoId,
                  title: v.title || 'Video Lesson',
                  channelTitle: v.channel || v.channelTitle || null,
                  thumbnailUrl: v.thumbnail || v.thumbnailUrl || null,
                  duration: v.duration || 'Lesson',
                  durationSeconds: Number(v.durationSeconds) || 0,
                  order: vIdx,
                },
              });
            }
          }
        }
      }

      // 4. Create Prerequisites
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const currentNodeId = n.id ? idMap.get(n.id) : idMap.get(String(i));
        if (!currentNodeId) continue;

        const prereqList = Array.isArray(n.prerequisites) ? n.prerequisites : [];
        for (const p of prereqList) {
          const prereqId = idMap.get(p) || p;
          if (prereqId && prereqId !== currentNodeId) {
            await tx.nodePrerequisite.create({
              data: {
                nodeId: currentNodeId,
                prerequisiteNodeId: prereqId,
              },
            }).catch(() => {
              // Ignore duplicate or invalid prerequisite reference
            });
          }
        }
      }

      // 5. Log activity
      await tx.learningActivity.create({
        data: {
          userId,
          type: 'ROADMAP_CREATED',
          title: `Created roadmap "${rm.title}"`,
          roadmapId: rm.id,
          roadmapTitle: rm.title,
        },
      });

      return rm;
    });

    return res.status(201).json({ roadmap: result });
  } catch (err) {
    console.error('[Roadmaps POST error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to create roadmap.' } });
  }
});

// ─── PUT /api/roadmaps/:id ─────────────────────────────────────────────────────
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const roadmap = await prisma.roadmap.findUnique({
      where: { id },
    });

    if (!roadmap) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Roadmap not found.' } });
    }

    if (roadmap.userId !== req.user!.id) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Permission denied.' } });
    }

    const { title, description, category, nodes } = req.body;

    const updated = await prisma.$transaction(async (tx) => {
      const rm = await tx.roadmap.update({
        where: { id },
        data: {
          title: title !== undefined ? String(title).trim() : undefined,
          description: description !== undefined ? String(description).trim() : undefined,
          category: category !== undefined ? String(category).trim() : undefined,
        },
      });

      // If nodes array provided, update/sync nodes
      if (Array.isArray(nodes)) {
        // Delete existing nodes and re-create for clean sync
        await tx.roadmapNode.deleteMany({ where: { roadmapId: rm.id } });

        const idMap = new Map<string, string>();
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const created = await tx.roadmapNode.create({
            data: {
              roadmapId: rm.id,
              title: n.title?.trim() || `Node ${i + 1}`,
              subtitle: n.subtitle?.trim() || null,
              description: n.description?.trim() || null,
              difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(n.difficulty) ? n.difficulty : 'Beginner',
              estimatedMinutes: Number(n.estimatedMinutes) || 30,
              order: i,
              keyTakeaways: JSON.stringify(Array.isArray(n.keyTakeaways) ? n.keyTakeaways : []),
            },
          });

          if (n.id) idMap.set(n.id, created.id);
          idMap.set(String(i), created.id);

          if (Array.isArray(n.videos)) {
            for (let vIdx = 0; vIdx < n.videos.length; vIdx++) {
              const v = n.videos[vIdx];
              if (v && (v.id || v.youtubeVideoId)) {
                await tx.nodeVideo.create({
                  data: {
                    nodeId: created.id,
                    youtubeVideoId: v.id || v.youtubeVideoId,
                    title: v.title || 'Video Lesson',
                    channelTitle: v.channel || v.channelTitle || null,
                    thumbnailUrl: v.thumbnail || v.thumbnailUrl || null,
                    duration: v.duration || 'Lesson',
                    durationSeconds: Number(v.durationSeconds) || 0,
                    order: vIdx,
                  },
                });
              }
            }
          }
        }

        // Prerequisites
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const currentNodeId = n.id ? idMap.get(n.id) : idMap.get(String(i));
          if (!currentNodeId) continue;

          const prereqList = Array.isArray(n.prerequisites) ? n.prerequisites : [];
          for (const p of prereqList) {
            const prereqId = idMap.get(p) || p;
            if (prereqId && prereqId !== currentNodeId) {
              await tx.nodePrerequisite.create({
                data: {
                  nodeId: currentNodeId,
                  prerequisiteNodeId: prereqId,
                },
              }).catch(() => {});
            }
          }
        }
      }

      return rm;
    });

    return res.json({ roadmap: updated });
  } catch (err) {
    console.error('[Roadmap PUT error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to update roadmap.' } });
  }
});

// ─── DELETE /api/roadmaps/:id ──────────────────────────────────────────────────
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const roadmap = await prisma.roadmap.findUnique({
      where: { id },
    });

    if (!roadmap) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Roadmap not found.' } });
    }

    if (roadmap.userId !== req.user!.id) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Permission denied.' } });
    }

    await prisma.roadmap.delete({
      where: { id },
    });

    return res.json({ message: 'Roadmap deleted successfully.' });
  } catch (err) {
    console.error('[Roadmap DELETE error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to delete roadmap.' } });
  }
});

export default router;
