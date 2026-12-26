export type WilayaStatus = 'ACTIVE' | 'COMING_SOON' | 'INACTIVE';

export interface WilayaData {
  code: string;
  nameAr: string;
  nameFr: string;
  region: 'Centre' | 'Est' | 'Ouest' | 'Sud';
  status: WilayaStatus;
  agencies: number;
  homeDelivery: boolean;
  stopDesk: boolean;
  lat: number;
  lng: number;
  // Normalized 0-500 SVG coordinates based on accurate Algeria projection
  mapX: number;
  mapY: number;
}

// Function to compute accurate SVG coordinates from real Algerian geographic Lat/Lng
// Lon span: -9° to 10° (19° span) -> mapX = ((lng - (-9)) / 19) * 500
// Lat span: 19° to 37.5° (18.5° span) -> mapY = ((37.5 - lat) / 18.5) * 500
export function geoToMap(lat: number, lng: number): { x: number; y: number } {
  const x = Math.round(((lng - (-9)) / 19) * 500);
  const y = Math.round(((37.5 - lat) / 18.5) * 500);
  return { x, y };
}

export const ALGERIA_WILAYAS: WilayaData[] = [
  { code: '01', nameAr: 'أدرار', nameFr: 'Adrar', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 27.87, lng: -0.28, mapX: 230, mapY: 260 },
  { code: '02', nameAr: 'الشلف', nameFr: 'Chlef', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.16, lng: 1.33, mapX: 272, mapY: 36 },
  { code: '03', nameAr: 'الأغواط', nameFr: 'Laghouat', region: 'Sud', status: 'ACTIVE', agencies: 1, homeDelivery: true, stopDesk: true, lat: 34.11, lng: 2.10, mapX: 312, mapY: 100 },
  { code: '04', nameAr: 'أم البواقي', nameFr: 'Oum El Bouaghi', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 35.87, lng: 7.11, mapX: 424, mapY: 44 },
  { code: '05', nameAr: 'باتنة', nameFr: 'Batna', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 35.55, lng: 6.17, mapX: 399, mapY: 53 },
  { code: '06', nameAr: 'بجاية', nameFr: 'Béjaïa', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.75, lng: 5.08, mapX: 370, mapY: 20 },
  { code: '07', nameAr: 'بسكرة', nameFr: 'Biskra', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 34.85, lng: 5.73, mapX: 388, mapY: 72 },
  { code: '08', nameAr: 'بشار', nameFr: 'Béchar', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 31.62, lng: -2.22, mapX: 178, mapY: 159 },
  { code: '09', nameAr: 'البليدة', nameFr: 'Blida', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.47, lng: 2.83, mapX: 311, mapY: 28 },
  { code: '10', nameAr: 'البويرة', nameFr: 'Bouira', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.37, lng: 3.90, mapX: 339, mapY: 31 },
  { code: '11', nameAr: 'تمنراست', nameFr: 'Tamanrasset', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 22.79, lng: 5.52, mapX: 382, mapY: 398 },
  { code: '12', nameAr: 'تبسة', nameFr: 'Tébessa', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 35.40, lng: 8.12, mapX: 450, mapY: 57 },
  { code: '13', nameAr: 'تلمسان', nameFr: 'Tlemcen', region: 'Ouest', status: 'ACTIVE', agencies: 2, homeDelivery: true, stopDesk: true, lat: 34.88, lng: -1.31, mapX: 202, mapY: 71 },
  { code: '14', nameAr: 'تيارت', nameFr: 'Tiaret', region: 'Ouest', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 35.37, lng: 1.32, mapX: 272, mapY: 58 },
  { code: '15', nameAr: 'تيزي وزو', nameFr: 'Tizi Ouzou', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.71, lng: 4.05, mapX: 343, mapY: 21 },
  { code: '16', nameAr: 'الجزائر', nameFr: 'Alger', region: 'Centre', status: 'ACTIVE', agencies: 1, homeDelivery: true, stopDesk: true, lat: 36.75, lng: 3.06, mapX: 317, mapY: 20 },
  { code: '17', nameAr: 'الجلفة', nameFr: 'Djelfa', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 34.67, lng: 3.25, mapX: 322, mapY: 76 },
  { code: '18', nameAr: 'جيجل', nameFr: 'Jijel', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.82, lng: 5.77, mapX: 389, mapY: 18 },
  { code: '19', nameAr: 'سطيف', nameFr: 'Sétif', region: 'Est', status: 'ACTIVE', agencies: 1, homeDelivery: true, stopDesk: true, lat: 36.19, lng: 5.41, mapX: 379, mapY: 35 },
  { code: '20', nameAr: 'سعيدة', nameFr: 'Saïda', region: 'Ouest', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 34.83, lng: 0.15, mapX: 241, mapY: 72 },
  { code: '21', nameAr: 'سكيكدة', nameFr: 'Skikda', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.87, lng: 6.91, mapX: 419, mapY: 17 },
  { code: '22', nameAr: 'سيدي بلعباس', nameFr: 'Sidi Bel Abbès', region: 'Ouest', status: 'ACTIVE', agencies: 1, homeDelivery: true, stopDesk: true, lat: 35.20, lng: -0.63, mapX: 220, mapY: 62 },
  { code: '23', nameAr: 'عنابة', nameFr: 'Annaba', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.90, lng: 7.76, mapX: 441, mapY: 16 },
  { code: '24', nameAr: 'قالمة', nameFr: 'Guelma', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.46, lng: 7.43, mapX: 432, mapY: 28 },
  { code: '25', nameAr: 'قسنطينة', nameFr: 'Constantine', region: 'Est', status: 'ACTIVE', agencies: 2, homeDelivery: true, stopDesk: true, lat: 36.36, lng: 6.61, mapX: 411, mapY: 31 },
  { code: '26', nameAr: 'المدية', nameFr: 'Médéa', region: 'Centre', status: 'ACTIVE', agencies: 2, homeDelivery: true, stopDesk: true, lat: 36.26, lng: 2.75, mapX: 309, mapY: 34 },
  { code: '27', nameAr: 'مستغانم', nameFr: 'Mostaganem', region: 'Ouest', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 35.93, lng: 0.09, mapX: 239, mapY: 42 },
  { code: '28', nameAr: 'المسيلة', nameFr: "M'Sila", region: 'Est', status: 'ACTIVE', agencies: 1, homeDelivery: true, stopDesk: true, lat: 35.70, lng: 4.54, mapX: 356, mapY: 49 },
  { code: '29', nameAr: 'معسكر', nameFr: 'Mascara', region: 'Ouest', status: 'ACTIVE', agencies: 1, homeDelivery: true, stopDesk: true, lat: 35.40, lng: 0.14, mapX: 241, mapY: 57 },
  { code: '30', nameAr: 'ورقلة', nameFr: 'Ouargla', region: 'Sud', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 31.95, lng: 5.33, mapX: 377, mapY: 150 },
  { code: '31', nameAr: 'وهران', nameFr: 'Oran', region: 'Ouest', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 35.70, lng: -0.63, mapX: 220, mapY: 49 },
  { code: '32', nameAr: 'البيض', nameFr: 'El Bayadh', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 33.68, lng: 1.02, mapX: 264, mapY: 103 },
  { code: '33', nameAr: 'إليزي', nameFr: 'Illizi', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 26.48, lng: 8.48, mapX: 460, mapY: 298 },
  { code: '34', nameAr: 'برج بوعريريج', nameFr: 'Bordj Bou Arreridj', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.07, lng: 4.76, mapX: 362, mapY: 39 },
  { code: '35', nameAr: 'بومرداس', nameFr: 'Boumerdès', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.76, lng: 3.47, mapX: 328, mapY: 20 },
  { code: '36', nameAr: 'الطارف', nameFr: 'El Tarf', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.77, lng: 8.31, mapX: 456, mapY: 20 },
  { code: '37', nameAr: 'تندوف', nameFr: 'Tindouf', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 27.67, lng: -8.14, mapX: 23, mapY: 266 },
  { code: '38', nameAr: 'تيسمسيلت', nameFr: 'Tissemsilt', region: 'Ouest', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 35.61, lng: 1.81, mapX: 284, mapY: 51 },
  { code: '39', nameAr: 'الوادي', nameFr: 'El Oued', region: 'Sud', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 33.37, lng: 6.86, mapX: 417, mapY: 112 },
  { code: '40', nameAr: 'خنشلة', nameFr: 'Khenchela', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 35.43, lng: 7.14, mapX: 425, mapY: 56 },
  { code: '41', nameAr: 'سوق أهراس', nameFr: 'Souk Ahras', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.29, lng: 7.95, mapX: 446, mapY: 33 },
  { code: '42', nameAr: 'تيبازة', nameFr: 'Tipaza', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.59, lng: 2.44, mapX: 301, mapY: 25 },
  { code: '43', nameAr: 'ميلة', nameFr: 'Mila', region: 'Est', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.45, lng: 6.26, mapX: 402, mapY: 28 },
  { code: '44', nameAr: 'عين الدفلى', nameFr: 'Aïn Defla', region: 'Centre', status: 'ACTIVE', agencies: 0, homeDelivery: true, stopDesk: false, lat: 36.26, lng: 1.97, mapX: 289, mapY: 34 },
  { code: '45', nameAr: 'النعامة', nameFr: 'Naâma', region: 'Ouest', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 33.27, lng: -0.31, mapX: 229, mapY: 114 },
  { code: '46', nameAr: 'عين تموشنت', nameFr: 'Aïn Témouchent', region: 'Ouest', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 35.30, lng: -1.14, mapX: 207, mapY: 59 },
  { code: '47', nameAr: 'غرداية', nameFr: 'Ghardaïa', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 32.49, lng: 3.67, mapX: 333, mapY: 135 },
  { code: '48', nameAr: 'غليزان', nameFr: 'Relizane', region: 'Ouest', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 35.74, lng: 0.55, mapX: 251, mapY: 48 },
  { code: '49', nameAr: 'تيميمون', nameFr: 'Timimoun', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 29.26, lng: 0.23, mapX: 243, mapY: 223 },
  { code: '50', nameAr: 'برج باجي مختار', nameFr: 'Bordj Badji Mokhtar', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 21.33, lng: 0.95, mapX: 262, mapY: 437 },
  { code: '51', nameAr: 'أولاد جلال', nameFr: 'Ouled Djellal', region: 'Est', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 34.43, lng: 5.07, mapX: 370, mapY: 83 },
  { code: '52', nameAr: 'بني عباس', nameFr: 'Béni Abbès', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 30.13, lng: -2.17, mapX: 180, mapY: 199 },
  { code: '53', nameAr: 'عين صالح', nameFr: 'In Salah', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 27.20, lng: 2.47, mapX: 302, mapY: 278 },
  { code: '54', nameAr: 'عين قزام', nameFr: 'In Guezzam', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 19.57, lng: 5.77, mapX: 389, mapY: 485 },
  { code: '55', nameAr: 'توقرت', nameFr: 'Touggourt', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 33.10, lng: 6.06, mapX: 396, mapY: 119 },
  { code: '56', nameAr: 'جانت', nameFr: 'Djanet', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 24.55, lng: 9.48, mapX: 486, mapY: 350 },
  { code: '57', nameAr: 'المغير', nameFr: "El M'Ghair", region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 33.95, lng: 5.92, mapX: 393, mapY: 96 },
  { code: '58', nameAr: 'المنيعة', nameFr: 'El Meniaa', region: 'Sud', status: 'COMING_SOON', agencies: 0, homeDelivery: false, stopDesk: false, lat: 30.58, lng: 2.88, mapX: 313, mapY: 187 },
];
