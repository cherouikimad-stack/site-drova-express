import { db, withDbRetry } from './index.ts';
import { merchantApplications } from './schema.ts';
import { eq, desc, sql, ilike, or, and, SQL } from 'drizzle-orm';

export interface NewMerchantApplication {
  storeName: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string;
  wilaya: string;
  commune: string;
  businessType: string;
  productCategory: string;
  estimatedDailyParcels: number;
  currentDeliveryCompany?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  websiteUrl?: string;
  notes?: string;
  privacyAccepted: boolean;
}

export async function createMerchantApplication(data: NewMerchantApplication) {
  try {
    const inserted = await withDbRetry(() =>
      db.insert(merchantApplications)
        .values({
          storeName: data.storeName.trim(),
          contactPerson: data.contactPerson.trim(),
          phone: data.phone.trim(),
          whatsapp: data.whatsapp ? data.whatsapp.trim() : null,
          wilaya: data.wilaya.trim(),
          commune: data.commune.trim(),
          businessType: data.businessType.trim(),
          productCategory: data.productCategory.trim(),
          estimatedDailyParcels: data.estimatedDailyParcels,
          currentDeliveryCompany: data.currentDeliveryCompany ? data.currentDeliveryCompany.trim() : null,
          facebookUrl: data.facebookUrl ? data.facebookUrl.trim() : null,
          instagramUrl: data.instagramUrl ? data.instagramUrl.trim() : null,
          websiteUrl: data.websiteUrl ? data.websiteUrl.trim() : null,
          notes: data.notes ? data.notes.trim() : null,
          privacyAccepted: data.privacyAccepted,
          status: 'NEW',
        })
        .returning()
    );

    return inserted[0];
  } catch (error) {
    console.error('Database operation failed while recording merchant application.');
    throw new Error('Database operation failed while recording application', { cause: error });
  }
}

export async function getMerchantApplications(params: {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  try {
    const limit = params.limit ?? 50;
    const offset = params.offset ?? 0;

    const conditions: SQL[] = [];

    if (params.status && params.status !== 'ALL') {
      conditions.push(eq(merchantApplications.status, params.status));
    }

    if (params.search) {
      const searchPattern = `%${params.search}%`;
      const searchCond = or(
        ilike(merchantApplications.storeName, searchPattern),
        ilike(merchantApplications.contactPerson, searchPattern),
        ilike(merchantApplications.phone, searchPattern),
        ilike(merchantApplications.wilaya, searchPattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const baseQuery = db.select().from(merchantApplications);
    const filteredQuery = conditions.length > 0 ? baseQuery.where(and(...conditions)) : baseQuery;

    return await withDbRetry(() =>
      filteredQuery.orderBy(desc(merchantApplications.createdAt)).limit(limit).offset(offset)
    );
  } catch (error) {
    console.error('Database query failed for merchant applications.');
    throw new Error('Database query failed for merchant applications', { cause: error });
  }
}

export async function getMerchantApplicationById(id: number) {
  try {
    const records = await db.select().from(merchantApplications).where(eq(merchantApplications.id, id)).limit(1);
    return records[0] || null;
  } catch (error) {
    console.error('Database query failed for single merchant application.');
    throw new Error('Database query failed', { cause: error });
  }
}

export async function updateMerchantApplicationStatus(id: number, status: string, adminNotes?: string) {
  try {
    const updated = await db.update(merchantApplications)
      .set({
        status,
        ...(adminNotes !== undefined ? { adminNotes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(merchantApplications.id, id))
      .returning();

    return updated[0] || null;
  } catch (error) {
    console.error('Database update failed for merchant application status.');
    throw new Error('Database update failed', { cause: error });
  }
}

export async function getMerchantApplicationsStats() {
  try {
    const all = await withDbRetry(() =>
      db.select({
        status: merchantApplications.status,
        count: sql<number>`count(*)::int`,
      })
      .from(merchantApplications)
      .groupBy(merchantApplications.status)
    );

    const stats = {
      TOTAL: 0,
      NEW: 0,
      REVIEWING: 0,
      CONTACTED: 0,
      APPROVED: 0,
      REJECTED: 0,
    };

    for (const item of all) {
      stats.TOTAL += item.count;
      if (item.status in stats) {
        (stats as Record<string, number>)[item.status] = item.count;
      }
    }

    return stats;
  } catch (error) {
    console.error('Database stats aggregation failed for merchant applications.');
    throw new Error('Database stats aggregation failed', { cause: error });
  }
}
