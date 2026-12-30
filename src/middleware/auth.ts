import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { and, eq, sql } from 'drizzle-orm';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

function getAllowedAdminEmails(): Set<string> {
  const configured = process.env.ADMIN_EMAILS;
  if (!configured || !configured.trim()) {
    return new Set();
  }
  return new Set(
    configured
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.length > 0 && entry.includes('@'))
  );
}

export function getAllowedAdminEmailsList(): string[] {
  return Array.from(getAllowedAdminEmails());
}

export function isAllowedAdminEmail(
  email: string | undefined | null
): boolean {
  if (!email) return false;
  return getAllowedAdminEmails().has(email.trim().toLowerCase());
}

export function isAuthorizedAdminToken(decodedToken: DecodedIdToken): boolean {
  if (!decodedToken.email || decodedToken.email_verified !== true) {
    return false;
  }
  if (decodedToken.admin === true) {
    return true;
  }
  return isAllowedAdminEmail(decodedToken.email);
}

async function hasDatabaseAdminRole(uid: string, email: string): Promise<boolean> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const byUid = await db
      .select({ role: users.role })
      .from(users)
      .where(and(eq(users.uid, uid), eq(users.role, 'admin')))
      .limit(1);
    if (byUid.length > 0) return true;

    const byEmail = await db
      .select({ role: users.role })
      .from(users)
      .where(and(sql`LOWER(${users.email}) = ${normalizedEmail}`, eq(users.role, 'admin')))
      .limit(1);
    return byEmail.length > 0;
  } catch {
    return false;
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.slice('Bearer '.length).trim();

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const checkRevoked = process.env.FIREBASE_CHECK_REVOKED === 'true';
    const decodedToken = await adminAuth.verifyIdToken(token, checkRevoked);

    if (!decodedToken.email || decodedToken.email_verified !== true) {
      return res.status(403).json({
        error: 'Forbidden: Verified email required',
      });
    }

    const authorizedByClaimOrEnv = isAuthorizedAdminToken(decodedToken);
    const authorizedByDb = authorizedByClaimOrEnv
      ? true
      : await hasDatabaseAdminRole(decodedToken.uid, decodedToken.email);

    if (!authorizedByDb) {
      return res.status(403).json({
        error: 'Forbidden: Unauthorized admin account',
      });
    }

    // Optional strict MFA check when enabled in production environment
    if (process.env.ADMIN_ENFORCE_MFA === 'true') {
      const signInSecondFactor = decodedToken.firebase?.sign_in_second_factor;
      if (!signInSecondFactor) {
        return res.status(403).json({
          error: 'Forbidden: Multi-factor authentication required',
        });
      }
    }

    req.user = decodedToken;
    return next();
  } catch {
    return res.status(401).json({
      error: 'Unauthorized: Invalid authentication token',
    });
  }
};
