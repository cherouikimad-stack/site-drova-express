
import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

// حساب Google الوحيد المسموح له بدخول لوحة الإدارة
const DEFAULT_ADMIN_EMAILS = ['catalonaimad05@gmail.com'];

function getAllowedAdminEmails(): Set<string> {
  return new Set(DEFAULT_ADMIN_EMAILS);
}

export function isAllowedAdminEmail(
  email: string | undefined | null
): boolean {
  if (!email) return false;

  return getAllowedAdminEmails().has(email.trim().toLowerCase());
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
    const decodedToken = await adminAuth.verifyIdToken(token, true);

    if (!decodedToken.email || decodedToken.email_verified !== true) {
      return res.status(403).json({
        error: 'Forbidden: Verified email required'
      });
    }

    if (!isAllowedAdminEmail(decodedToken.email)) {
      return res.status(403).json({
        error: 'Forbidden: Unauthorized admin account'
      });
    }

    req.user = decodedToken;
    return next();

  } catch {
    return res.status(401).json({
      error: 'Unauthorized: Invalid authentication token'
    });
  }
};

