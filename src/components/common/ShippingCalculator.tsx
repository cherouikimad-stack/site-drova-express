import React, { useState, useMemo, useEffect } from 'react';
import { ALGERIA_WILAYAS, WilayaData } from '../../config/coverage.ts';
import { DEFAULT_TARIFFS, TariffZoneConfig, calculateShippingRate } from '../../config/tariffs.ts';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { Calculator, Truck, Building2, Package, ArrowRight, ShieldCheck, Check } from 'lucide-react';

interface ShippingCalculatorProps {
  onSelectAction?: () => void;
}

export const ShippingCalculator: React.FC<ShippingCalculatorProps> = ({ onSelectAction }) => {
  const { isRtl, language } = useLanguage();
  const [fromCode, setFromCode] = useState<string>('16'); // Default Alger
  const [toCode, setToCode] = useState<string>('31'); // Default Oran
  const [deliveryType, setDeliveryType] = useState<'DOMICILE' | 'STOP_DESK'>('DOMICILE');
  const [weightKg, setWeightKg] = useState<number>(1);
  const [codAmount, setCodAmount] = useState<number>(4500);
  const [tariffs, setTariffs] = useState<TariffZoneConfig>(DEFAULT_TARIFFS);

  // Load custom tariffs from server/localStorage if configured
  useEffect(() => {
    try {
      const saved = localStorage.getItem('drova_custom_tariffs');
      if (saved) {
        setTariffs(JSON.parse(saved));
      }
    } catch (e) {
      // Use defaults
    }
  }, []);

  // Pricing Calculation using centralized tariff matrix
  const calculation = useMemo(() => {
    const fromWilaya = ALGERIA_WILAYAS.find((w) => w.code === fromCode);
    const toWilaya = ALGERIA_WILAYAS.find((w) => w.code === toCode);

    if (!fromWilaya || !toWilaya) {
      return {
        basePrice: 600,
        weightExtra: 0,
        codFee: 0,
        total: 600,
        eta: '24h - 48h',
        stopDeskDiscountApplied: 0,
        fromName: '',
        toName: '',
      };
    }

    const res = calculateShippingRate(
      fromCode,
      toCode,
      deliveryType,
      weightKg,
      codAmount,
      tariffs
    );

    return {
      ...res,
      fromName: language === 'ar' ? fromWilaya.nameAr : fromWilaya.nameFr,
      toName: language === 'ar' ? toWilaya.nameAr : toWilaya.nameFr,
    };
  }, [fromCode, toCode, deliveryType, weightKg, codAmount, tariffs, language]);

  return (
    <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl shadow-xl overflow-hidden transition-colors">
      <div className="p-5 sm:p-6 bg-neutral-50 dark:bg-[#181818] border-b border-neutral-200 dark:border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#FF0000]/10 text-[#FF0000]">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              {language === 'ar' ? 'حاسبة أسعار التوصيل الفورية' : 'Calculateur de Tarifs Express'}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {language === 'ar'
                ? 'احسب كلفة الشحن إلى باب المنزل أو من المكتب بدقة'
                : 'Estimez vos frais d\'expédition à domicile ou en Stop-Desk'}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-bold text-[#FF0000] bg-red-500/10 px-2.5 py-1 rounded-full">
          DZD ESTIMATOR
        </span>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form controls (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* From Wilaya */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {language === 'ar' ? 'ولاية الانطلاق (Expédition)' : 'Wilaya de départ'}
              </label>
              <select
                value={fromCode}
                onChange={(e) => setFromCode(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
              >
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={`from-${w.code}`} value={w.code}>
                    {w.code} - {language === 'ar' ? w.nameAr : w.nameFr} ({w.nameFr})
                  </option>
                ))}
              </select>
            </div>

            {/* To Wilaya */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {language === 'ar' ? 'ولاية الوصول (Destination)' : 'Wilaya d\'arrivée'}
              </label>
              <select
                value={toCode}
                onChange={(e) => setToCode(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-xs font-medium text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
              >
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={`to-${w.code}`} value={w.code}>
                    {w.code} - {language === 'ar' ? w.nameAr : w.nameFr} ({w.nameFr})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Delivery Mode: Domicile vs Stop-Desk */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              {language === 'ar' ? 'طريقة التوصيل' : 'Mode de livraison'}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryType('DOMICILE')}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                  deliveryType === 'DOMICILE'
                    ? 'border-[#FF0000] bg-red-500/5 text-neutral-900 dark:text-white shadow-xs'
                    : 'border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    deliveryType === 'DOMICILE' ? 'bg-[#FF0000] text-white' : 'bg-neutral-100 dark:bg-neutral-800'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">
                    {language === 'ar' ? 'إلى باب المنزل (Domicile)' : 'À Domicile'}
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    {language === 'ar' ? 'توصيل مباشر للعميل' : 'Livraison directe client'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('STOP_DESK')}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                  deliveryType === 'STOP_DESK'
                    ? 'border-[#FF0000] bg-red-500/5 text-neutral-900 dark:text-white shadow-xs'
                    : 'border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    deliveryType === 'STOP_DESK' ? 'bg-[#FF0000] text-white' : 'bg-neutral-100 dark:bg-neutral-800'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">
                    {language === 'ar' ? 'من المكتب (Stop-Desk)' : 'En Stop-Desk'}
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    {language === 'ar' ? 'سعر اقتصادي -200 دج' : 'Économique (-200 DZD)'}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Weight & COD Slider */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                <span>{language === 'ar' ? 'الوزن التقريبي' : 'Poids du colis'}</span>
                <span className="font-mono text-[#FF0000] font-bold">{weightKg} KG</span>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full accent-[#FF0000] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 mt-0.5">
                <span>1 KG</span>
                <span>5 KG (Inclus)</span>
                <span>25 KG</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {language === 'ar' ? 'مبلغ التحصيل (COD)' : 'Montant à encaisser (COD)'}
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={codAmount}
                  onChange={(e) => setCodAmount(Number(e.target.value))}
                  className="w-full bg-neutral-50 dark:bg-[#0C0C0C] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-xs font-mono font-bold text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                />
                <span className="absolute top-1/2 -translate-y-1/2 right-3 text-xs font-mono font-bold text-neutral-400">
                  DZD
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Result Summary Card (5 cols) */}
        <div className="lg:col-span-5 bg-neutral-50 dark:bg-[#0C0C0C] border border-neutral-200 dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-white/10 pb-3">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {language === 'ar' ? 'المسار' : 'Trajet'}
              </span>
              <span className="text-xs font-bold text-neutral-900 dark:text-white">
                {calculation.fromName} → {calculation.toName}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                <span>{language === 'ar' ? 'سعر الشحن الأساسي:' : 'Tarif de base:'}</span>
                <span className="font-mono font-bold text-neutral-900 dark:text-white">
                  {calculation.basePrice} DZD
                </span>
              </div>

              {calculation.weightExtra > 0 && (
                <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                  <span>{language === 'ar' ? 'زيادة الوزن الإضافي:' : 'Supplément poids (>5kg):'}</span>
                  <span className="font-mono text-[#FF0000]">+{calculation.weightExtra} DZD</span>
                </div>
              )}

              <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                <span>{language === 'ar' ? 'المدة التقديرية:' : 'Délai estimé:'}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  {calculation.eta}
                </span>
              </div>

              <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                <span>{language === 'ar' ? 'تأمين التحصيل COD:' : 'Assurance & COD:'}</span>
                <span className="font-mono text-neutral-500">
                  {calculation.codFee > 0 ? `+${calculation.codFee} DZD` : 'مجاني (0 DZD)'}
                </span>
              </div>
            </div>

            {/* Total Price Hero Display */}
            <div className="pt-3 border-t border-neutral-200 dark:border-white/10">
              <div className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                {language === 'ar' ? 'السعر التقديري الإجمالي' : 'Total Estimé'}
              </div>
              <div className="text-3xl font-black text-neutral-900 dark:text-white font-mono tracking-tight flex items-baseline gap-1 mt-1">
                <span>{calculation.total}</span>
                <span className="text-sm font-bold text-[#FF0000]">DZD</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-white/10">
            <button
              onClick={onSelectAction}
              className="w-full py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white bg-[#FF0000] hover:bg-[#e00000] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{language === 'ar' ? 'فتح حساب تاجر والشحن الآن' : 'Ouvrir un Compte Marchand'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <p className="text-[10px] text-center text-neutral-400 mt-2">
              {language === 'ar'
                ? 'أسعار خاصة وتخفيضات شهرية لأصحاب المتاجر الإلكترونية'
                : 'Tarifs préférentiels pour les e-commerçants à fort volume'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
