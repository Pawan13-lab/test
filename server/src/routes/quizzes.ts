import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// ─── GET /api/quiz-results ─────────────────────────────────────────────────────
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const results = await prisma.quizResult.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
    });

    const formatted = results.map((r) => ({
      id: r.id,
      quizId: r.quizId || undefined,
      nodeId: r.nodeId || undefined,
      nodeTitle: r.nodeTitle || undefined,
      roadmapId: r.roadmapId || undefined,
      roadmapTitle: r.roadmapTitle || undefined,
      score: r.score,
      totalQuestions: r.totalQuestions,
      percentage: r.percentage,
      userAnswers: (() => {
        try { return r.userAnswers ? JSON.parse(r.userAnswers) : {}; } catch { return {}; }
      })(),
      completedAt: r.completedAt.toISOString(),
    }));

    return res.json({ results: formatted });
  } catch (err) {
    console.error('[Quiz Results GET error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch quiz results.' } });
  }
});

// ─── POST /api/quiz-results ────────────────────────────────────────────────────
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { quizId, nodeId, nodeTitle, roadmapId, roadmapTitle, score, totalQuestions, percentage, userAnswers } = req.body;

    const result = await prisma.quizResult.create({
      data: {
        userId,
        quizId: quizId || null,
        nodeId: nodeId || null,
        nodeTitle: nodeTitle || null,
        roadmapId: roadmapId || null,
        roadmapTitle: roadmapTitle || null,
        score: Number(score) || 0,
        totalQuestions: Number(totalQuestions) || 1,
        percentage: Number(percentage) || 0,
        userAnswers: userAnswers ? JSON.stringify(userAnswers) : null,
      },
    });

    await prisma.learningActivity.create({
      data: {
        userId,
        type: 'QUIZ_COMPLETED',
        title: `Scored ${result.score}/${result.totalQuestions} (${result.percentage}%) on "${nodeTitle || 'Quiz'}"`,
        roadmapId: roadmapId || null,
        roadmapTitle: roadmapTitle || null,
        nodeId: nodeId || null,
        nodeTitle: nodeTitle || null,
      },
    }).catch(() => {});

    return res.status(201).json({
      result: {
        id: result.id,
        quizId: result.quizId || undefined,
        nodeId: result.nodeId || undefined,
        nodeTitle: result.nodeTitle || undefined,
        roadmapId: result.roadmapId || undefined,
        roadmapTitle: result.roadmapTitle || undefined,
        score: result.score,
        totalQuestions: result.totalQuestions,
        percentage: result.percentage,
        completedAt: result.completedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error('[Quiz Results POST error]', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to record quiz result.' } });
  }
});

export default router;
