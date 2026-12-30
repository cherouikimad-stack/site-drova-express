import { db } from './index.ts';
import { users } from './schema.ts';
import { eq, sql } from 'drizzle-orm';
import { isAllowedAdminEmail } from '../middleware/auth.ts';

export async function getOrCreateUser(uid: string, email: string, hasAdminClaim = false) {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    const byUid = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    const byEmail = await db
      .select()
      .from(users)
      .where(sql`LOWER(${users.email}) = ${normalizedEmail}`);

    const hasExistingAdminRole =
      byUid[0]?.role === 'admin' || byEmail.some((row) => row.role === 'admin');
    const role =
      hasAdminClaim || isAllowedAdminEmail(normalizedEmail) || hasExistingAdminRole
        ? 'admin'
        : 'user';

    // If a pre-authorized placeholder admin row exists for this verified email, bind the real Firebase UID cleanly
    const placeholderRow = byEmail.find((row) => row.uid.startsWith('pending_admin_'));
    if (placeholderRow && byUid.length === 0) {
      const promoted = await db
        .update(users)
        .set({
          uid,
          email: normalizedEmail,
          role,
        })
        .where(eq(users.id, placeholderRow.id))
        .returning();
      return promoted[0];
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          role,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database user synchronization failed.');
    throw new Error('Database user synchronization failed', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const result = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error('Database query failed for admin user lookup.');
    throw new Error('Database query failed', { cause: error });
  }
}

export async function listAdminUsers() {
  try {
    return await db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.role, 'admin'))
      .orderBy(users.id);
  } catch (error) {
    console.error('Database query failed for listing admin users.');
    throw new Error('Database query failed for listing admins', { cause: error });
  }
}

export async function upsertAdminUser(uid: string, email: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const byUid = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    const byEmail = await db
      .select()
      .from(users)
      .where(sql`LOWER(${users.email}) = ${normalizedEmail}`);

    const placeholderRow = byEmail.find((row) => row.uid.startsWith('pending_admin_'));
    if (placeholderRow && byUid.length === 0) {
      const updated = await db
        .update(users)
        .set({ uid, email: normalizedEmail, role: 'admin' })
        .where(eq(users.id, placeholderRow.id))
        .returning({
          id: users.id,
          uid: users.uid,
          email: users.email,
          role: users.role,
          createdAt: users.createdAt,
        });
      return updated[0];
    }

    const result = await db
      .insert(users)
      .values({ uid, email: normalizedEmail, role: 'admin' })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: normalizedEmail, role: 'admin' },
      })
      .returning({
        id: users.id,
        uid: users.uid,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });
    return result[0];
  } catch (error) {
    console.error('Database upsert failed for admin user.');
    throw new Error('Database upsert failed for admin user', { cause: error });
  }
}

export async function deleteAdminUserById(id: number) {
  try {
    const deleted = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        uid: users.uid,
        email: users.email,
        role: users.role,
      });
    return deleted[0] || null;
  } catch (error) {
    console.error('Database delete failed for admin user.');
    throw new Error('Database delete failed for admin user', { cause: error });
  }
}

