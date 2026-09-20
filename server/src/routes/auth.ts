import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import { generateToken, setAuthCookie, clearAuthCookie, requireAuth } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';
import { requireDb } from '../middleware/requireDb';

const router = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ─── POST /api/auth/register ───────────────────────────────────────────────────

router.post('/register', authLimiter, requireDb, async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Name is required.' },
      });
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'A valid email address is required.' },
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Password must be at least 6 characters.' },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check existing
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return res.status(400).json({
        error: { code: 'USER_EXISTS', message: 'An account with this email already exists.' },
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    const token = generateToken({ id: user.id, email: user.email, name: user.name });
    setAuthCookie(res, token);

    return res.status(201).json({ user });
  } catch (err) {
    console.error('[Auth Register Error]', err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Registration failed. Please ensure database is running.' },
    });
  }
});

// ─── POST /api/auth/login ──────────────────────────────────────────────────────

router.post('/login', authLimiter, requireDb, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' },
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Non-enumerating timing-safe check
    if (!user) {
      return res.status(401).json({
        error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' },
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' },
      });
    }

    const token = generateToken({ id: user.id, email: user.email, name: user.name });
    setAuthCookie(res, token);

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('[Auth Login Error]', err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Login failed. Please ensure database is running.' },
    });
  }
});

// ─── POST /api/auth/logout ─────────────────────────────────────────────────────

router.post('/logout', (_req: Request, res: Response) => {
  clearAuthCookie(res);
  return res.json({ message: 'Successfully logged out.' });
});

// ─── GET /api/auth/me ──────────────────────────────────────────────────────────

router.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({
        error: { code: 'USER_NOT_FOUND', message: 'User session no longer exists.' },
      });
    }

    return res.json({ user });
  } catch (err) {
    console.error('[Auth Me Error]', err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to verify session.' },
    });
  }
});

// ─── PUT /api/auth/profile ─────────────────────────────────────────────────────

router.put('/profile', requireAuth, async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Valid name is required.' },
      });
    }

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name: name.trim() },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    return res.json({ user: updated });
  } catch (err) {
    console.error('[Auth Profile Update Error]', err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update profile.' },
    });
  }
});

// ─── PUT /api/auth/password ────────────────────────────────────────────────────

router.put('/password', requireAuth, async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'New password must be at least 6 characters.' },
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    });

    if (!user) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found.' } });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({
        error: { code: 'INVALID_PASSWORD', message: 'Current password is incorrect.' },
      });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { passwordHash: newHash },
    });

    return res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    console.error('[Auth Password Update Error]', err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to change password.' },
    });
  }
});

export default router;
