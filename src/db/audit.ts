import { db, withDbRetry } from './index.ts';
import { adminAuditLogs } from './schema.ts';
import { desc } from 'drizzle-orm';

export interface NewAuditLogEntry {
  adminUid: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  summary: string;
  ipAddress?: string;
}

/**
 * Records an administrative action persistently without blocking the primary
 * business mutation if audit storage experiences a transient issue.
 */
export async function recordAdminAuditLog(entry: NewAuditLogEntry): Promise<void> {
  try {
    await withDbRetry(() =>
      db.insert(adminAuditLogs).values({
        adminUid: entry.adminUid.slice(0, 128),
        adminEmail: entry.adminEmail.trim().toLowerCase().slice(0, 200),
        action: entry.action.slice(0, 80),
        targetType: entry.targetType.slice(0, 80),
        targetId: entry.targetId ? entry.targetId.slice(0, 120) : null,
        summary: entry.summary.slice(0, 500),
        ipAddress: entry.ipAddress ? entry.ipAddress.slice(0, 100) : null,
      })
    );
  } catch {
    console.error('Failed to persist admin audit log entry.');
  }
}

export async function getAdminAuditLogs(limit = 100) {
  const safeLimit = Math.min(500, Math.max(1, limit));
  try {
    return await withDbRetry(() =>
      db
        .select()
        .from(adminAuditLogs)
        .orderBy(desc(adminAuditLogs.createdAt))
        .limit(safeLimit)
    );
  } catch (error) {
    console.error('Database query failed for admin audit logs.');
    throw new Error('Database query failed for audit logs', { cause: error });
  }
}
