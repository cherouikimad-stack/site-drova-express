import { db } from './index.ts';
import { coverageWilayas } from './schema.ts';
import { asc, eq } from 'drizzle-orm';
import { ALGERIA_WILAYAS, WilayaStatus } from '../config/coverage.ts';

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

/**
 * Returns all 58 Algerian wilayas with DB overrides merged over official defaults,
 * ensuring partial DB seeding never hides unedited wilayas.
 */
export async function getAllCoverageWilayas(): Promise<CoverageWilayaRecord[]> {
  try {
    const rows = await db.select().from(coverageWilayas).orderBy(asc(coverageWilayas.code));
    hasLoggedCoverageFallback = false;
    if (rows.length === 0) {
      return DEFAULT_COVERAGE_WILAYAS;
    }
    const dbMap = new Map(rows.map((r) => [r.code, r]));
    return DEFAULT_COVERAGE_WILAYAS.map((def) => {
      const override = dbMap.get(def.code);
      if (!override) return def;
      return {
        code: def.code,
        nameAr: override.nameAr || def.nameAr,
        nameFr: override.nameFr || def.nameFr,
        status: override.status || def.status,
        agenciesCount: override.agenciesCount ?? def.agenciesCount,
        homeDelivery: override.homeDelivery ?? def.homeDelivery,
        stopDesk: override.stopDesk ?? def.stopDesk,
      };
    });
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
  status: WilayaStatus,
  agenciesCount?: number,
  homeDelivery?: boolean,
  stopDesk?: boolean
) {
  const paddedCode = code.trim().padStart(2, '0');
  const baseWilaya = ALGERIA_WILAYAS.find((w) => w.code === paddedCode);
  if (!baseWilaya) {
    return null;
  }

  try {
    const existingRows = await db
      .select()
      .from(coverageWilayas)
      .where(eq(coverageWilayas.code, paddedCode))
      .limit(1);
    const existing = existingRows[0];

    const nextAgencies = agenciesCount !== undefined ? agenciesCount : (existing?.agenciesCount ?? baseWilaya.agencies);
    const nextHome = homeDelivery !== undefined ? homeDelivery : (existing?.homeDelivery ?? baseWilaya.homeDelivery);
    const nextDesk = stopDesk !== undefined ? stopDesk : (existing?.stopDesk ?? baseWilaya.stopDesk);

    const updated = await db
      .insert(coverageWilayas)
      .values({
        code: paddedCode,
        nameAr: baseWilaya.nameAr,
        nameFr: baseWilaya.nameFr,
        status,
        agenciesCount: nextAgencies,
        homeDelivery: nextHome,
        stopDesk: nextDesk,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: coverageWilayas.code,
        set: {
          status,
          ...(agenciesCount !== undefined ? { agenciesCount } : {}),
          ...(homeDelivery !== undefined ? { homeDelivery } : {}),
          ...(stopDesk !== undefined ? { stopDesk } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    return updated[0] || null;
  } catch (error) {
    console.error('Database update failed for coverage wilaya.');
    throw new Error('Database update failed for coverage wilaya', { cause: error });
  }
}
