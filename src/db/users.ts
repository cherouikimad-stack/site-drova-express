import { db } from './index.ts';
import { users } from './schema.ts';
import { eq } from 'drizzle-orm';
import { isAllowedAdminEmail } from '../middleware/auth.ts';

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const role = isAllowedAdminEmail(normalizedEmail) ? 'admin' : 'user';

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
