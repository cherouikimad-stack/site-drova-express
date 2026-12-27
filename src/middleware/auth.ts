import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

// Fallback single owner account used ONLY when ADMIN_EMAILS env var is not configured
const DEFAULT_ADMIN_EMAILS = ['catalonaimad05@gmail.com'];

function getAllowedAdminEmails(): Set<string> {
  const configured = process.env.ADMIN_EMAILS;
  if (configured && configured.trim().length > 0) {
    const parsed = configured
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.length > 0 && entry.includes('@'));
    if (parsed.length > 0) {
      return new Set(parsed);
    }
  }
  return new Set(DEFAULT_ADMIN_EMAILS);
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

    if (!isAuthorizedAdminToken(decodedToken)) {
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
