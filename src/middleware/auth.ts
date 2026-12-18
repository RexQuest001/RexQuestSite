import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq, sql } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { profiles } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  profile?: {
    id: string;
    uid: string;
    email: string;
    displayName: string;
    role: string;
    avatarUrl: string | null;
  };
}

export async function syncUserProfile(decoded: DecodedIdToken) {
  const uid = decoded.uid;
  const email = (decoded.email ?? '').toLowerCase();
  const displayName = decoded.name ?? email.split('@')[0] ?? 'Studio Member';
  const avatarUrl = decoded.picture ?? '';

  const configuredAdminEmail = (process.env['ADMIN_EMAIL'] ?? '').trim().toLowerCase();

  // Check if user already exists
  const existing = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
  if (existing.length > 0) {
    const current = existing[0];
    // Promote if ADMIN_EMAIL matches
    if (configuredAdminEmail && email === configuredAdminEmail && current.role !== 'admin') {
      const updated = await db
        .update(profiles)
        .set({ role: 'admin', email, displayName, avatarUrl, updatedAt: new Date() })
        .where(eq(profiles.uid, uid))
        .returning();
      return updated[0];
    }
    const updated = await db
      .update(profiles)
      .set({ email, displayName, avatarUrl, updatedAt: new Date() })
      .where(eq(profiles.uid, uid))
      .returning();
    return updated[0];
  }

  // First-user admin bootstrap when no admin exists yet, or when ADMIN_EMAIL matches
  const adminCountRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(profiles)
    .where(eq(profiles.role, 'admin'));
  const adminCount = adminCountRows[0]?.count ?? 0;

  const shouldBeAdmin =
    (configuredAdminEmail && email === configuredAdminEmail) || adminCount === 0;

  const inserted = await db
    .insert(profiles)
    .values({
      uid,
      email,
      displayName,
      avatarUrl,
      role: shouldBeAdmin ? 'admin' : 'user',
    })
    .onConflictDoUpdate({
      target: profiles.uid,
      set: { email, displayName, avatarUrl, updatedAt: new Date() },
    })
    .returning();

  return inserted[0];
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.profile = await syncUserProfile(decoded);
    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.profile || req.profile.role !== 'admin') {
      res.status(403).json({
        error: 'Forbidden: Administrator privileges are required to access the RexQuest CMS.',
      });
      return;
    }
    next();
  });
};
