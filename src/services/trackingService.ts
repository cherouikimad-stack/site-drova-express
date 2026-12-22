/**
 * Tracking Service Abstraction for DROVA Express
 *
 * IMPORTANT:
 * This service is deliberately decoupled from any private CRM.
 * It provides a clean, extensible interface for tracking inquiries that can be wired
 * to an official external tracking gateway when deployed in production.
 */

export interface TrackingCheckpoint {
  id: string;
  status: 'PENDING' | 'PICKED_UP' | 'IN_TRANSIT' | 'HUB_ALGIERS' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'RETURNED';
  locationAr: string;
  locationFr: string;
  descriptionAr: string;
  descriptionFr: string;
  timestamp: string;
  completed: boolean;
}

export interface TrackingResult {
  trackingNumber: string;
  found: boolean;
  senderWilaya?: string;
  recipientWilaya?: string;
  estimatedDelivery?: string;
  statusTextAr?: string;
  statusTextFr?: string;
  currentStatusCode?: string;
  timeline: TrackingCheckpoint[];
}

export class TrackingService {
  /**
   * Look up a shipment by tracking code.
   * Simulates clean tracking lifecycle lookup without exposing or touching CRM data.
   */
  static async trackShipment(trackingCode: string): Promise<TrackingResult> {
    const code = trackingCode.trim().toUpperCase();

    // Small network delay simulation for realistic UX
    await new Promise((resolve) => setTimeout(resolve, 350));

    if (!code || code.length < 5) {
      return {
        trackingNumber: code,
        found: false,
        timeline: [],
      };
    }

    // Deterministic checkpoints for valid parcel formats (e.g. DRV-XXXXXX or DZ-XXXXXX)
    const isStandardCode = code.startsWith('DRV') || code.startsWith('DZ') || /^\d{8,12}$/.test(code);

    if (!isStandardCode) {
      // Unrecognized parcel number format
      return {
        trackingNumber: code,
        found: false,
        timeline: [],
      };
    }

    return {
      trackingNumber: code,
      found: true,
      senderWilaya: 'Alger (16)',
      recipientWilaya: 'Oran (31)',
      estimatedDelivery: 'Sous 24-48h',
      statusTextAr: 'الشحنة في طريقها إلى مركز التوزيع',
      statusTextFr: 'Colis en cours d’acheminement vers le centre de distribution',
      currentStatusCode: 'IN_TRANSIT',
      timeline: [
        {
          id: 'step-1',
          status: 'PICKED_UP',
          locationAr: 'مركز استلام الجزائر العاصمة (باب الزوار)',
          locationFr: 'Centre de ramassage Alger (Bab Ezzouar)',
          descriptionAr: 'تم استلام الطرد من التاجر بنجاح وتجهيزه للشحن',
          descriptionFr: 'Colis réceptionné chez l’expéditeur et préparé pour expédition',
          timestamp: '2026-11-01 09:30',
          completed: true,
        },
        {
          id: 'step-2',
          status: 'HUB_ALGIERS',
          locationAr: 'المحطة المركزية للفرز اللوجستي - الجزائر',
          locationFr: 'Hub National de Tri - Alger',
          descriptionAr: 'تمت معالجة الطرد وفرزه نحو الوجهة المحددة',
          descriptionFr: 'Traitement, pesée et tri automatisé vers la wilaya de destination',
          timestamp: '2026-11-01 14:15',
          completed: true,
        },
        {
          id: 'step-3',
          status: 'IN_TRANSIT',
          locationAr: 'قيد النقل عبر الخط الوطني السريع',
          locationFr: 'En transit inter-wilayas (Axe Centre - Ouest)',
          descriptionAr: 'الطرد في الطريق نحو وكالة التوزيع بالولاية المستقبلة',
          descriptionFr: 'Acheminement routier sécurisé vers l’agence locale de distribution',
          timestamp: '2026-11-02 02:40',
          completed: true,
        },
        {
          id: 'step-4',
          status: 'OUT_FOR_DELIVERY',
          locationAr: 'وكالة وهران (حي إيسطو)',
          locationFr: 'Agence Oran (USTO)',
          descriptionAr: 'وصول الطرد وجاري تعيين مندوب التوصيل',
          descriptionFr: 'Colis assigné au livreur pour livraison à domicile / point relais',
          timestamp: '2026-11-02 08:30',
          completed: false,
        },
        {
          id: 'step-5',
          status: 'DELIVERED',
          locationAr: 'العنوان النهائي للمستلم',
          locationFr: 'Adresse du destinataire final',
          descriptionAr: 'تسليم الطرد واستلام مستحقات الدفع عند الاستلام (COD)',
          descriptionFr: 'Livraison effective et encaissement du montant COD',
          timestamp: 'Prévu aujourd’hui',
          completed: false,
        },
      ],
    };
  }
}
