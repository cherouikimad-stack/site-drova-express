/**
 * DROVA Express - Official Shipping Tariffs & Pricing Matrix
 * Inspired by national courier standards in Algeria (Yalidine, ZR Express, Noest).
 * 
 * You can modify these values anytime directly in this file
 * or dynamically through the Admin Portal (/admin -> Paramètres / Tarifs).
 */

export interface TariffZoneConfig {
  intraWilaya: number;       // Livraison locale (ex: Alger -> Alger): 400 DZD
  capitalToNorth: number;    // Alger vers wilayas du Nord / Centre: 500 DZD
  capitalToEastWest: number; // Alger vers wilayas de l'Est / Ouest: 600 DZD
  interWilayas: number;      // Inter-wilayas hors Alger (ex: Oran -> Constantine): 700 DZD
  sudNear: number;           // Wilayas du Sud Proche (Biskra, El Oued, Ghardaïa, Ouargla): 850 DZD
  grandSud: number;          // Grand Sud (Tamanrasset, Adrar, Tindouf, Djanet, In Salah): 1200 DZD
  stopDeskDiscount: number;  // Réduction retrait en agence Stop-Desk: 200 DZD
  extraKgPrice: number;      // Tarif par kilogramme supplémentaire au-delà de 5kg: 50 DZD
  codFreeThreshold: number;  // Seuil gratuité encaissement COD: 20000 DZD
  codPercentageFee: number;  // Pourcentage commission au-delà du seuil (1%): 0.01
}

export const DEFAULT_TARIFFS: TariffZoneConfig = {
  intraWilaya: 400,
  capitalToNorth: 500,
  capitalToEastWest: 600,
  interWilayas: 700,
  sudNear: 850,
  grandSud: 1200,
  stopDeskDiscount: 200,
  extraKgPrice: 50,
  codFreeThreshold: 20000,
  codPercentageFee: 0.01,
};

/**
 * Calculates delivery price and estimated transit time between two Algerian wilayas.
 */
export function calculateShippingRate(
  fromCode: string,
  toCode: string,
  deliveryType: 'DOMICILE' | 'STOP_DESK',
  weightKg: number = 1,
  codAmount: number = 0,
  tariffs: TariffZoneConfig = DEFAULT_TARIFFS
) {
  const isSameWilaya = fromCode === toCode;
  const isCapitalInvolved = fromCode === '16' || toCode === '16';

  // Grand Sud wilayas (Tamanrasset, Illizi, Tindouf, Bordj Badji Mokhtar, In Salah, In Guezzam, Djanet)
  const grandSudCodes = ['11', '33', '37', '50', '53', '54', '56'];
  // Sud wilayas (Adrar, Laghouat, Béchar, Biskra, El Bayadh, Ouargla, El Oued, Naâma, Ghardaïa, Timimoun, Ouled Djellal, Béni Abbès, Touggourt, El M'Ghair, El Meniaa)
  const sudCodes = [
    '01', '03', '07', '08', '30', '32', '39', '45', '47',
    '49', '51', '52', '55', '57', '58',
  ];

  let baseRate = tariffs.capitalToEastWest;
  let eta = '24h - 48h';

  if (isSameWilaya) {
    baseRate = tariffs.intraWilaya;
    eta = '24h Express';
  } else if (grandSudCodes.includes(toCode) || grandSudCodes.includes(fromCode)) {
    baseRate = tariffs.grandSud;
    eta = '72h - 96h';
  } else if (sudCodes.includes(toCode) || sudCodes.includes(fromCode)) {
    baseRate = tariffs.sudNear;
    eta = '48h - 72h';
  } else if (isCapitalInvolved) {
    // North close wilayas (Blida, Boumerdès, Tipaza)
    if (['09', '35', '42'].includes(toCode) || ['09', '35', '42'].includes(fromCode)) {
      baseRate = tariffs.capitalToNorth;
      eta = '24h Garanti';
    } else {
      baseRate = tariffs.capitalToEastWest;
      eta = '24h - 48h';
    }
  } else {
    // Inter-wilayas (e.g. Oran to Constantine)
    baseRate = tariffs.interWilayas;
    eta = '24h - 48h';
  }

  // Stop-Desk reduction
  if (deliveryType === 'STOP_DESK') {
    baseRate = Math.max(250, baseRate - tariffs.stopDeskDiscount);
  }

  // Weight surcharge: first 5kg free, each extra kg charged
  const extraKg = Math.max(0, weightKg - 5);
  const weightFee = extraKg * tariffs.extraKgPrice;

  // COD collection fee
  const codFee = codAmount > tariffs.codFreeThreshold
    ? Math.round(codAmount * tariffs.codPercentageFee)
    : 0;

  const total = baseRate + weightFee + codFee;

  return {
    basePrice: baseRate,
    weightExtra: weightFee,
    codFee,
    total,
    eta,
    stopDeskDiscountApplied: deliveryType === 'STOP_DESK' ? tariffs.stopDeskDiscount : 0,
  };
}
