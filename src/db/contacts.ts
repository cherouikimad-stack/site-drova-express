import { db, withDbRetry } from './index.ts';
import { contactSubmissions } from './schema.ts';
import { eq, desc } from 'drizzle-orm';

export interface NewContactSubmission {
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
}

export async function createContactSubmission(data: NewContactSubmission) {
  try {
    const inserted = await withDbRetry(() =>
      db.insert(contactSubmissions)
        .values({
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: data.email ? data.email.trim() : null,
          subject: data.subject.trim(),
          message: data.message.trim(),
          status: 'NEW',
        })
        .returning()
    );

    return inserted[0];
  } catch (error) {
    console.error('Database insertion failed for contact submission.');
    throw new Error('Database insertion failed for contact message', { cause: error });
  }
}

export async function getContactSubmissions(limit = 100) {
  try {
    return await withDbRetry(() =>
      db.select()
        .from(contactSubmissions)
        .orderBy(desc(contactSubmissions.createdAt))
        .limit(limit)
    );
  } catch (error) {
    console.error('Database query failed for contact submissions.');
    throw new Error('Database query failed for contact messages', { cause: error });
  }
}

export async function updateContactStatus(id: number, status: string) {
  try {
    const updated = await db.update(contactSubmissions)
      .set({ status })
      .where(eq(contactSubmissions.id, id))
      .returning();

    return updated[0] || null;
  } catch (error) {
    console.error('Database update failed for contact status.');
    throw new Error('Database update failed', { cause: error });
  }
}
