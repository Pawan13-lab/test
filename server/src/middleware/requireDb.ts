import { Request, Response, NextFunction } from 'express';
import { isDatabaseConnected } from '../db';

/**
 * Middleware that short-circuits any route needing the database
 * when PostgreSQL is not reachable (e.g. Docker / Postgres not running).
 *
 * Returns a clean 503 JSON response instead of letting Prisma throw
 * ugly connection errors into the console.
 */
export function requireDb(req: Request, res: Response, next: NextFunction): void {
  if (!isDatabaseConnected()) {
    res.status(503).json({
      error: {
        code: 'DATABASE_OFFLINE',
        message: 'Database is not running. Start PostgreSQL or Docker to enable cloud features.',
      },
    });
    return;
  }
  next();
}
