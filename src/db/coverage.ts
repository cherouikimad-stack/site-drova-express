import { db } from './index.ts';
import { coverageWilayas } from './schema.ts';
import { eq, asc } from 'drizzle-orm';
import { ALGERIA_WILAYAS } from '../config/coverage.ts';

export interface CoverageWilayaRecord {
  code: string;
  nameAr: string;
  nameFr: string;
  status: string;
  agenciesCount: number | null;
  homeDelivery: boolean | null;
  stopDesk: boolean | null;
}

const DEFAULT_COVERAGE_WILAYAS: CoverageWilayaRecord[] = ALGERIA_WILAYAS.map((w) => ({
  code: w.code,
  nameAr: w.nameAr,
  nameFr: w.nameFr,
  status: w.status,
  agenciesCount: w.agencies,
  homeDelivery: w.homeDelivery,
  stopDesk: w.stopDesk,
}));

let hasLoggedCoverageFallback = false;

export async function getAllCoverageWilayas(): Promise<CoverageWilayaRecord[]> {
  try {
    const rows = await db.select().from(coverageWilayas).orderBy(asc(coverageWilayas.code));
    hasLoggedCoverageFallback = false;
    return rows.length > 0 ? rows : DEFAULT_COVERAGE_WILAYAS;
  } catch {
    if (!hasLoggedCoverageFallback) {
      hasLoggedCoverageFallback = true;
      console.info('Using default coverage directory while SQL database is paused.');
    }
    return DEFAULT_COVERAGE_WILAYAS;
  }
}

export async function updateCoverageWilayaStatus(
  code: string,
  status: 'ACTIVE' | 'COMING_SOON',
  agenciesCount?: number,
  homeDelivery?: boolean,
  stopDesk?: boolean
) {
  try {
    const updated = await db.update(coverageWilayas)
      .set({
        status,
        ...(agenciesCount !== undefined ? { agenciesCount } : {}),
        ...(homeDelivery !== undefined ? { homeDelivery } : {}),
        ...(stopDesk !== undefined ? { stopDesk } : {}),
        updatedAt: new Date(),
      })
      .where(eq(coverageWilayas.code, code))
      .returning();

    return updated[0] || null;
  } catch (error) {
    console.error('Database update failed for coverage wilaya.');
    throw new Error('Database update failed for coverage wilaya', { cause: error });
  }
}
