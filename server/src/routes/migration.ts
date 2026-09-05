import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/import', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { roadmaps = [], progress = {}, notes = [], quizResults = [] } = req.body;

    let importedRoadmaps = 0;
    let importedVideos = 0;
    let importedNotes = 0;
    let importedQuizzes = 0;
    const errors: string[] = [];

    // 1. Import Completed Videos
    if (Array.isArray(progress.completedVideos)) {
      for (const vid of progress.completedVideos) {
        if (typeof vid === 'string' && vid.trim()) {
          try {
            await prisma.videoProgress.upsert({
              where: { userId_videoId: { userId, videoId: vid.trim() } },
              update: {},
              create: { userId, videoId: vid.trim() },
            });
            importedVideos++;
          } catch (e) {
            errors.push(`Failed to import video progress ${vid}`);
          }
        }
      }
    }

    // 2. Import Notes
    if (Array.isArray(notes)) {
      for (const n of notes) {
        if (n && typeof n.content === 'string' && n.content.trim()) {
          try {
            // Check duplicate by exact content and videoId/nodeId
            const exists = await prisma.note.findFirst({
              where: {
                userId,
                content: n.content.trim(),
                videoId: n.videoId || null,
              },
            });

            if (!exists) {
              await prisma.note.create({
                data: {
                  userId,
                  videoId: n.videoId || null,
                  videoTitle: n.videoTitle || null,
                  roadmapId: n.roadmapId || null,
                  roadmapTitle: n.roadmapTitle || null,
                  nodeId: n.nodeId || null,
                  nodeTitle: n.nodeTitle || null,
                  content: n.content.trim(),
                  isReflection: Boolean(n.isReflection),
                  createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
                  updatedAt: n.updatedAt ? new Date(n.updatedAt) : new Date(),
                },
              });
              importedNotes++;
            }
          } catch (e) {
            errors.push(`Failed to import a note`);
          }
        }
      }
    }

    // 3. Import Quiz Results
    if (Array.isArray(quizResults)) {
      for (const q of quizResults) {
        if (q && typeof q.score === 'number' && typeof q.totalQuestions === 'number') {
          try {
            await prisma.quizResult.create({
              data: {
                userId,
                quizId: q.quizId || null,
                nodeId: q.nodeId || null,
                nodeTitle: q.nodeTitle || null,
                roadmapId: q.roadmapId || null,
                roadmapTitle: q.roadmapTitle || null,
                score: q.score,
                totalQuestions: q.totalQuestions,
                percentage: Number(q.percentage) || Math.round((q.score / q.totalQuestions) * 100),
                userAnswers: q.userAnswers ? JSON.stringify(q.userAnswers) : null,
                completedAt: q.completedAt ? new Date(q.completedAt) : new Date(),
              },
            });
            importedQuizzes++;
          } catch (e) {
            errors.push(`Failed to import quiz result`);
          }
        }
      }
    }

    // 4. Import Custom Roadmaps
    if (Array.isArray(roadmaps)) {
      for (const rm of roadmaps) {
        if (rm && rm.title && typeof rm.title === 'string' && rm.isCustom) {
          try {
            const exists = await prisma.roadmap.findFirst({
              where: { userId, title: rm.title.trim() },
            });

            if (!exists) {
              await prisma.$transaction(async (tx) => {
                const createdRm = await tx.roadmap.create({
                  data: {
                    userId,
                    title: rm.title.trim(),
                    description: rm.description || '',
                    category: rm.category || 'General',
                    source: rm.source === 'ai' ? 'ai' : 'manual',
                    isCustom: true,
                  },
                });

                const idMap = new Map<string, string>();
                const nodesList = Array.isArray(rm.nodes) ? rm.nodes : [];

                for (let i = 0; i < nodesList.length; i++) {
                  const n = nodesList[i];
                  const createdNode = await tx.roadmapNode.create({
                    data: {
                      roadmapId: createdRm.id,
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

                // Prerequisites
                for (let i = 0; i < nodesList.length; i++) {
                  const n = nodesList[i];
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
              });

              importedRoadmaps++;
            }
          } catch (e) {
            errors.push(`Failed to import roadmap "${rm.title}"`);
          }
        }
      }
    }

    return res.json({
      success: true,
      imported: {
        roadmaps: importedRoadmaps,
        completedVideos: importedVideos,
        notes: importedNotes,
        quizResults: importedQuizzes,
      },
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err) {
    console.error('[Migration Import error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Migration failed.' } });
  }
});

export default router;
