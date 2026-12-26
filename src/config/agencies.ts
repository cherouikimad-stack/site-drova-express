export type AgencyStatus = 'OPEN' | 'COMING_SOON' | 'CLOSED';

export interface AgencyMarker {
  id: string;
  nameAr: string;
  nameFr: string;
  wilayaCode: string;
  wilayaAr: string;
  wilayaFr: string;
  lat: number;
  lng: number;
  status: AgencyStatus;
  mapsUrl?: string;
  phone?: string;
  address?: string;
}

export const DEFAULT_DROVA_AGENCIES: AgencyMarker[] = [
  {
    id: 'aflou-03',
    nameAr: 'مكتب أفلو',
    nameFr: 'Bureau Aflou',
    wilayaCode: '03',
    wilayaAr: 'الأغواط',
    wilayaFr: 'Laghouat',
    lat: 34.1128,
    lng: 2.1023,
    status: 'OPEN',
    mapsUrl: 'https://maps.app.goo.gl/XMnAWvfXM5kp2FJdA',
  },
  {
    id: 'bab-ezzouar-16',
    nameAr: 'مكتب باب الزوار',
    nameFr: 'Bureau Bab Ezzouar',
    wilayaCode: '16',
    wilayaAr: 'الجزائر',
    wilayaFr: 'Alger',
    lat: 36.7262,
    lng: 3.1829,
    status: 'OPEN',
    mapsUrl: 'https://maps.app.goo.gl/7SdsnjHAEoD9oiZo8',
  },
  {
    id: 'sig-29',
    nameAr: 'مكتب سيق',
    nameFr: 'Bureau Sig',
    wilayaCode: '29',
    wilayaAr: 'معسكر',
    wilayaFr: 'Mascara',
    lat: 35.5283,
    lng: -0.1937,
    status: 'OPEN',
    mapsUrl: 'https://maps.app.goo.gl/e94pa1PZaGjpWcCB8',
  },
  {
    id: 'el-khroub-25',
    nameAr: 'مكتب الخروب',
    nameFr: 'Bureau El Khroub',
    wilayaCode: '25',
    wilayaAr: 'قسنطينة',
    wilayaFr: 'Constantine',
    lat: 36.2633,
    lng: 6.6936,
    status: 'OPEN',
    mapsUrl: 'https://maps.app.goo.gl/JALUN8GknC3rCQvr5',
  },
  {
    id: 'medea-26',
    nameAr: 'مكتب المدية',
    nameFr: 'Bureau Médéa',
    wilayaCode: '26',
    wilayaAr: 'المدية',
    wilayaFr: 'Médéa',
    lat: 36.2642,
    lng: 2.7539,
    status: 'OPEN',
    mapsUrl: 'https://maps.app.goo.gl/aokWdPzkVr232ZXSA',
  },
  {
    id: 'chetouane-13',
    nameAr: 'مكتب شتوان - تلمسان',
    nameFr: 'Bureau Chetouane - Tlemcen',
    wilayaCode: '13',
    wilayaAr: 'تلمسان',
    wilayaFr: 'Tlemcen',
    lat: 34.9214,
    lng: -1.2951,
    status: 'OPEN',
    mapsUrl: 'https://maps.app.goo.gl/uJyFJMKhow7xp12N8',
  },
  {
    id: 'hennaya-13',
    nameAr: 'مكتب الحناية - تلمسان',
    nameFr: 'Bureau Hennaya - Tlemcen',
    wilayaCode: '13',
    wilayaAr: 'تلمسان',
    wilayaFr: 'Tlemcen',
    lat: 34.9514,
    lng: -1.3681,
    status: 'OPEN',
  },
  {
    id: 'ali-mendjeli-25',
    nameAr: 'مكتب علي منجلي',
    nameFr: 'Bureau Ali Mendjeli',
    wilayaCode: '25',
    wilayaAr: 'قسنطينة',
    wilayaFr: 'Constantine',
    lat: 36.2456,
    lng: 6.5719,
    status: 'OPEN',
  },
  {
    id: 'msila-28',
    nameAr: 'مكتب المسيلة',
    nameFr: "Bureau M'Sila",
    wilayaCode: '28',
    wilayaAr: 'المسيلة',
    wilayaFr: "M'Sila",
    lat: 35.7058,
    lng: 4.5419,
    status: 'OPEN',
  },
  {
    id: 'sba-22',
    nameAr: 'مكتب سيدي بلعباس',
    nameFr: 'Bureau Sidi Bel Abbès',
    wilayaCode: '22',
    wilayaAr: 'سيدي بلعباس',
    wilayaFr: 'Sidi Bel Abbès',
    lat: 35.1899,
    lng: -0.6309,
    status: 'OPEN',
  },
  {
    id: 'el-eulma-19',
    nameAr: 'مكتب العلمة',
    nameFr: 'Bureau El Eulma',
    wilayaCode: '19',
    wilayaAr: 'سطيف',
    wilayaFr: 'Sétif',
    lat: 36.1528,
    lng: 5.6902,
    status: 'OPEN',
  },
  {
    id: 'ksar-el-boukhari-26',
    nameAr: 'مكتب قصر البخاري',
    nameFr: 'Bureau Ksar El Boukhari',
    wilayaCode: '26',
    wilayaAr: 'المدية',
    wilayaFr: 'Médéa',
    lat: 35.8889,
    lng: 2.7491,
    status: 'OPEN',
  },
];

export function sanitizeHttpUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = String(url).trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function isValidAgencyStatus(value: unknown): value is AgencyStatus {
  return value === 'OPEN' || value === 'COMING_SOON' || value === 'CLOSED';
}

export function normalizeAgencyList(raw: unknown): AgencyMarker[] {
  if (!Array.isArray(raw)) return [...DEFAULT_DROVA_AGENCIES];
  const result: AgencyMarker[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = String(obj.id || '').trim();
    const nameAr = String(obj.nameAr || '').trim();
    const nameFr = String(obj.nameFr || nameAr).trim();
    const wilayaCode = String(obj.wilayaCode || '').trim().padStart(2, '0');
    const wilayaAr = String(obj.wilayaAr || '').trim();
    const wilayaFr = String(obj.wilayaFr || '').trim();
    const lat = Number(obj.lat);
    const lng = Number(obj.lng);
    if (!id || (!nameAr && !nameFr) || !wilayaCode || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      continue;
    }
    const status: AgencyStatus = isValidAgencyStatus(obj.status) ? obj.status : 'OPEN';
    const mapsUrl = sanitizeHttpUrl(typeof obj.mapsUrl === 'string' ? obj.mapsUrl : undefined);
    const phone = typeof obj.phone === 'string' && obj.phone.trim() ? obj.phone.trim() : undefined;
    const address = typeof obj.address === 'string' && obj.address.trim() ? obj.address.trim() : undefined;
    result.push({
      id,
      nameAr: nameAr || nameFr,
      nameFr: nameFr || nameAr,
      wilayaCode,
      wilayaAr,
      wilayaFr,
      lat,
      lng,
      status,
      ...(mapsUrl ? { mapsUrl } : {}),
      ...(phone ? { phone } : {}),
      ...(address ? { address } : {}),
    });
  }
  return result;
}
