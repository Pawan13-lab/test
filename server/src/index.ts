import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import youtubeRouter from './routes/youtube';
import aiRouter from './routes/ai';
import authRouter from './routes/auth';
import roadmapsRouter from './routes/roadmaps';
import progressRouter from './routes/progress';
import notesRouter from './routes/notes';
import quizzesRouter from './routes/quizzes';
import activityRouter from './routes/activity';
import migrationRouter from './routes/migration';
import { checkDatabaseConnection, isDatabaseConnected } from './db';
import { requireDb } from './middleware/requireDb';

const app = express();
const PORT = parseInt(process.env.PORT ?? '3001', 10);
const CORS_ORIGINS = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// ─── Middleware ────────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: CORS_ORIGINS.length === 1 ? CORS_ORIGINS[0] : CORS_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth', authRouter);
app.use('/api/roadmaps', requireDb, roadmapsRouter);
app.use('/api/progress', requireDb, progressRouter);
app.use('/api/notes', requireDb, notesRouter);
app.use('/api/quiz-results', requireDb, quizzesRouter);
app.use('/api/activity', requireDb, activityRouter);
app.use('/api/migration', requireDb, migrationRouter);
app.use('/api/youtube', youtubeRouter);
app.use('/api/ai', aiRouter);

// Health check — useful for confirming the server and services are reachable
app.get('/api/health', (_req: Request, res: Response) => {
  const hasYouTubeKey = Boolean(process.env.YOUTUBE_API_KEY);
  const hasOpenAIKey = Boolean(process.env.OPENAI_API_KEY);
  res.json({
    status: 'ok',
    databaseConnected: isDatabaseConnected(),
    youtubeConfigured: hasYouTubeKey,
    openaiConfigured: hasOpenAIKey,
    openaiModel: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Endpoint not found.' } });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Unhandled error]', err.message);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error.' } });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, async () => {
  const hasYTKey = Boolean(process.env.YOUTUBE_API_KEY);
  const hasAIKey = Boolean(process.env.OPENAI_API_KEY);
  const dbOk = await checkDatabaseConnection();

  console.log(`\n🎓 LearnPath API Server`);
  console.log(`   Listening on: http://localhost:${PORT}`);
  console.log(`   CORS origins: ${CORS_ORIGINS.join(', ')} (credentials: true)`);
  console.log(`   Database:     ${dbOk ? '✅ PostgreSQL Connected' : '⚠️  PostgreSQL Unreachable (run docker compose up -d)'}`);
  console.log(`   YouTube API:  ${hasYTKey ? '✅ Configured' : '⚠️  Not configured (mock mode)'}`);
  console.log(`   OpenAI API:   ${hasAIKey ? `✅ Configured (${process.env.OPENAI_MODEL ?? 'gpt-4o-mini'})` : '⚠️  Not configured'}`);
  console.log(`   Auth API:     POST /api/auth/register, POST /api/auth/login, GET /api/auth/me`);
  console.log(`   Cloud API:    /api/roadmaps, /api/progress, /api/notes, /api/quiz-results, /api/activity\n`);
});
