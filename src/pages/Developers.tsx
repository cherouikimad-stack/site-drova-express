import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { ScrollReveal } from '../components/common/ScrollReveal.tsx';
import {
  Code,
  Terminal,
  Zap,
  Globe,
  CloudSun,
  DollarSign,
  Search,
  Copy,
  Check,
  Play,
  ArrowRight,
  ArrowLeft,
  Server,
  ShieldCheck,
  Send,
  Boxes,
  Truck,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import {
  CorridorWeather,
  CurrencyRate,
  AlgerianCommune,
  searchAlgerianCommunes,
} from '../services/publicApisService.ts';

interface DevelopersProps {
  onNavigate: (path: string) => void;
}

type ApiEndpointKey = 'TRACKING' | 'TARIFF' | 'WILAYAS' | 'POSTAL_CODES';
type CodeLanguage = 'curl' | 'javascript' | 'python' | 'php';

export const Developers: React.FC<DevelopersProps> = ({ onNavigate }) => {
  const { isRtl } = useLanguage();
  const { isDark } = useTheme();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  // State for Interactive API Console
  const [activeEndpoint, setActiveEndpoint] = useState<ApiEndpointKey>('TRACKING');
  const [selectedLang, setSelectedLang] = useState<CodeLanguage>('javascript');
  const [consoleLoading, setConsoleLoading] = useState(false);
  const [consoleResponse, setConsoleResponse] = useState<any>(null);
  const [consoleStatus, setConsoleStatus] = useState<number | null>(null);
  const [consoleLatency, setConsoleLatency] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Parameter Inputs for Console
  const [trackingInput, setTrackingInput] = useState('DRV-882390');
  const [originWilaya, setOriginWilaya] = useState('16');
  const [destWilaya, setDestWilaya] = useState('31');
  const [deliveryType, setDeliveryType] = useState<'HOME' | 'STOP_DESK'>('HOME');
  const [weightKg, setWeightKg] = useState('2.5');
  const [postalSearchQuery, setPostalSearchQuery] = useState('Oran');

  // Live Public APIs Data (Open-Meteo & Frankfurter)
  const [corridorWeather, setCorridorWeather] = useState<CorridorWeather[]>([]);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [currencyData, setCurrencyData] = useState<CurrencyRate | null>(null);
  const [currencyAmount, setCurrencyAmount] = useState('100');
  const [currencyBase, setCurrencyBase] = useState<'EUR' | 'USD'>('EUR');

  // Algerian Postal Directory Search Tool
  const [postalSearchResults, setPostalSearchResults] = useState<AlgerianCommune[]>([]);

  // Fetch Public Transit Weather and Currency on mount
  useEffect(() => {
    loadTransitWeather();
    loadCurrencyRates();
    setPostalSearchResults(searchAlgerianCommunes('Alger'));
  }, []);

  const loadTransitWeather = async () => {
    setWeatherLoading(true);
    try {
      const res = await fetch('/api/public/transit-weather');
      if (res.ok) {
        const data = await res.json();
        setCorridorWeather(data.hubs || []);
      }
    } catch (err) {
      console.error('Weather load error:', err);
    } finally {
      setWeatherLoading(false);
    }
  };

  const loadCurrencyRates = async () => {
    try {
      const res = await fetch('/api/public/currency-rates');
      if (res.ok) {
        const data = await res.json();
        setCurrencyData(data);
      }
    } catch (err) {
      console.error('Currency load error:', err);
    }
  };

  const handlePostalSearch = (q: string) => {
    setPostalSearchQuery(q);
    setPostalSearchResults(searchAlgerianCommunes(q));
  };

  // Run selected API request in the interactive console
  const handleExecuteRequest = async () => {
    setConsoleLoading(true);
    setConsoleResponse(null);
    setConsoleStatus(null);
    const startTime = performance.now();

    try {
      let url = '';
      let options: RequestInit = { method: 'GET' };

      if (activeEndpoint === 'TRACKING') {
        url = '/api/v1/shipments/track';
        options = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ trackingNumber: trackingInput.trim() }),
        };
      } else if (activeEndpoint === 'TARIFF') {
        url = '/api/v1/rates/estimate';
        options = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            originWilaya,
            destinationWilaya: destWilaya,
            deliveryType,
            weightKg: Number(weightKg) || 1,
          }),
        };
      } else if (activeEndpoint === 'WILAYAS') {
        url = '/api/v1/coverage/wilayas';
        options = { method: 'GET' };
      } else if (activeEndpoint === 'POSTAL_CODES') {
        url = `/api/public/postal-codes?q=${encodeURIComponent(postalSearchQuery)}`;
        options = { method: 'GET' };
      }

      const res = await fetch(url, options);
      const data = await res.json();
      const endTime = performance.now();

      setConsoleStatus(res.status);
      setConsoleLatency(Math.round(endTime - startTime));
      setConsoleResponse(data);
    } catch (err: any) {
      setConsoleStatus(500);
      setConsoleResponse({ error: 'FETCH_ERROR', message: err.message });
    } finally {
      setConsoleLoading(false);
    }
  };

  // Generate dynamic code snippets based on active endpoint and current parameters
  const generateSnippet = (lang: CodeLanguage): string => {
    if (activeEndpoint === 'TRACKING') {
      if (lang === 'curl') {
        return `curl -X POST https://drovaexpress.com/api/v1/shipments/track \\
  -H "Content-Type: application/json" \\
  -d '{"trackingNumber": "${trackingInput}"}'`;
      }
      if (lang === 'javascript') {
        return `// Track parcel with DROVA Express REST API
const response = await fetch('https://drovaexpress.com/api/v1/shipments/track', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ trackingNumber: '${trackingInput}' })
});
const data = await response.json();
console.log('Shipment Status:', data.shipment.currentStatusCode);`;
      }
      if (lang === 'python') {
        return `import requests

url = "https://drovaexpress.com/api/v1/shipments/track"
payload = {"trackingNumber": "${trackingInput}"}
response = requests.post(url, json=payload)

print(response.json())`;
      }
      if (lang === 'php') {
        return `<?php
// WooCommerce / Custom PHP tracking inquiry
$curl = curl_init();
curl_setopt_array($curl, [
  CURLOPT_URL => "https://drovaexpress.com/api/v1/shipments/track",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => json_encode(["trackingNumber" => "${trackingInput}"]),
  CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
]);
$response = curl_exec($curl);
curl_close($curl);
$data = json_decode($response, true);
?>`;
      }
    }

    if (activeEndpoint === 'TARIFF') {
      if (lang === 'curl') {
        return `curl -X POST https://drovaexpress.com/api/v1/rates/estimate \\
  -H "Content-Type: application/json" \\
  -d '{
    "originWilaya": "${originWilaya}",
    "destinationWilaya": "${destWilaya}",
    "deliveryType": "${deliveryType}",
    "weightKg": ${weightKg}
  }'`;
      }
      if (lang === 'javascript') {
        return `// Estimate delivery cost & transit delay for e-commerce checkout
const res = await fetch('https://drovaexpress.com/api/v1/rates/estimate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    originWilaya: '${originWilaya}',
    destinationWilaya: '${destWilaya}',
    deliveryType: '${deliveryType}',
    weightKg: ${weightKg}
  })
});
const rate = await res.json();
console.log('Estimated Rate:', rate.totalEstimatedRateDzd, 'DZD');`;
      }
      if (lang === 'python') {
        return `import requests

res = requests.post("https://drovaexpress.com/api/v1/rates/estimate", json={
    "originWilaya": "${originWilaya}",
    "destinationWilaya": "${destWilaya}",
    "deliveryType": "${deliveryType}",
    "weightKg": ${weightKg}
})
print(res.json()["totalEstimatedRateDzd"], "DZD")`;
      }
      if (lang === 'php') {
        return `<?php
// Calculate shipping rate dynamically during WooCommerce checkout
$data = [
  "originWilaya" => "${originWilaya}",
  "destinationWilaya" => "${destWilaya}",
  "deliveryType" => "${deliveryType}",
  "weightKg" => ${weightKg}
];
$options = [
  'http' => [
    'header'  => "Content-type: application/json\\r\\n",
    'method'  => 'POST',
    'content' => json_encode($data)
  ]
];
$result = file_get_contents('https://drovaexpress.com/api/v1/rates/estimate', false, stream_context_create($options));
$pricing = json_decode($result, true);
?>`;
      }
    }

    if (activeEndpoint === 'WILAYAS') {
      if (lang === 'curl') {
        return `curl -X GET https://drovaexpress.com/api/v1/coverage/wilayas`;
      }
      if (lang === 'javascript') {
        return `const res = await fetch('https://drovaexpress.com/api/v1/coverage/wilayas');
const { wilayas } = await res.json();
console.log('Available wilayas:', wilayas.length);`;
      }
      if (lang === 'python') {
        return `import requests
res = requests.get("https://drovaexpress.com/api/v1/coverage/wilayas")
wilayas = res.json()["wilayas"]`;
      }
      if (lang === 'php') {
        return `<?php
$json = file_get_contents("https://drovaexpress.com/api/v1/coverage/wilayas");
$coverage = json_decode($json, true);
?>`;
      }
    }

    // Postal codes
    if (lang === 'curl') {
      return `curl -X GET "https://drovaexpress.com/api/public/postal-codes?q=${encodeURIComponent(postalSearchQuery)}"`;
    }
    return `const res = await fetch('https://drovaexpress.com/api/public/postal-codes?q=${encodeURIComponent(postalSearchQuery)}');
const data = await res.json();
console.log('Found communes:', data.results);`;
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generateSnippet(selectedLang));
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="pt-24 pb-20 bg-neutral-100 dark:bg-[#0A0A0A] min-h-screen text-neutral-900 dark:text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* ========================================================
            HERO HEADER
           ======================================================== */}
        <ScrollReveal direction="up" duration={600}>
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF0000]/10 border border-[#FF0000]/25 text-[#FF0000] text-xs font-mono font-bold tracking-wider uppercase">
              <Code className="w-3.5 h-3.5" />
              <span>DROVA REST API & Public Services (Directory from public-apis)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              واجهات برمجة التطبيقات للمطورين والمتاجر الإلكترونية
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed font-sans">
              اربط متجرك الإلكتروني على <strong className="text-neutral-900 dark:text-white">Shopify, WooCommerce</strong> أو موقعك الخاص مباشرة بأسطول DROVA Express. تتبع الطرود لحظياً، احسب تكاليف الشحن، واطلع على حالة الطرقات وأسعار الصرف عبر خدمات الـ API المفتوحة.
            </p>
          </div>
        </ScrollReveal>

        {/* ========================================================
            SECTION 1: INTERACTIVE API CONSOLE (TRY IT LIVE)
           ======================================================== */}
        <ScrollReveal direction="up" duration={700}>
          <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            {/* Top Bar with Endpoint Selector Tabs */}
            <div className="border-b border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#181818] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <button
                  onClick={() => { setActiveEndpoint('TRACKING'); setConsoleResponse(null); }}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeEndpoint === 'TRACKING'
                      ? 'bg-[#FF0000] text-white shadow-md'
                      : 'bg-white dark:bg-[#202020] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                  }`}
                >
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-black/20">POST</span>
                  <span>/api/v1/shipments/track</span>
                </button>

                <button
                  onClick={() => { setActiveEndpoint('TARIFF'); setConsoleResponse(null); }}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeEndpoint === 'TARIFF'
                      ? 'bg-[#FF0000] text-white shadow-md'
                      : 'bg-white dark:bg-[#202020] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                  }`}
                >
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-black/20">POST</span>
                  <span>/api/v1/rates/estimate</span>
                </button>

                <button
                  onClick={() => { setActiveEndpoint('WILAYAS'); setConsoleResponse(null); }}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeEndpoint === 'WILAYAS'
                      ? 'bg-[#FF0000] text-white shadow-md'
                      : 'bg-white dark:bg-[#202020] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                  }`}
                >
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-black/20">GET</span>
                  <span>/api/v1/coverage/wilayas</span>
                </button>

                <button
                  onClick={() => { setActiveEndpoint('POSTAL_CODES'); setConsoleResponse(null); }}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeEndpoint === 'POSTAL_CODES'
                      ? 'bg-[#FF0000] text-white shadow-md'
                      : 'bg-white dark:bg-[#202020] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'
                  }`}
                >
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-black/20">GET</span>
                  <span>/api/public/postal-codes</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-neutral-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Production API Ready</span>
              </div>
            </div>

            {/* Console Body: 2-column layout (Inputs + Request on left, Code + JSON response on right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x dark:divide-white/10 divide-neutral-200">
              
              {/* Left Column: Interactive Parameters Form */}
              <div className="lg:col-span-5 p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500 font-mono mb-2">
                    Request Parameters (مدخلات الطلب)
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    عدّل المدخلات أدناه لتوليد الكود البرمجي واختبار الاستجابة فورياً.
                  </p>
                </div>

                {/* Tracking input */}
                {activeEndpoint === 'TRACKING' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-mono font-bold text-neutral-700 dark:text-neutral-300">
                      Tracking Number (رمز الطرد)
                    </label>
                    <input
                      type="text"
                      value={trackingInput}
                      onChange={(e) => setTrackingInput(e.target.value)}
                      placeholder="e.g. DRV-882390"
                      className="w-full bg-neutral-100 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                    />
                    <div className="flex flex-wrap gap-2 text-[11px] font-mono text-neutral-500">
                      <span>أمثلة:</span>
                      {['DRV-882390', 'DRV-401928', 'DZ-102938'].map((code) => (
                        <button
                          key={code}
                          onClick={() => setTrackingInput(code)}
                          className="hover:text-[#FF0000] underline cursor-pointer"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tariff parameters */}
                {activeEndpoint === 'TARIFF' && (
                  <div className="space-y-4 text-xs font-mono">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">
                          Origin Wilaya
                        </label>
                        <select
                          value={originWilaya}
                          onChange={(e) => setOriginWilaya(e.target.value)}
                          className="w-full bg-neutral-100 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                        >
                          <option value="16">16 - Alger</option>
                          <option value="31">31 - Oran</option>
                          <option value="25">25 - Constantine</option>
                          <option value="19">19 - Sétif</option>
                          <option value="09">09 - Blida</option>
                          <option value="47">47 - Ghardaïa</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">
                          Destination Wilaya
                        </label>
                        <select
                          value={destWilaya}
                          onChange={(e) => setDestWilaya(e.target.value)}
                          className="w-full bg-neutral-100 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                        >
                          <option value="31">31 - Oran</option>
                          <option value="25">25 - Constantine</option>
                          <option value="16">16 - Alger</option>
                          <option value="19">19 - Sétif</option>
                          <option value="23">23 - Annaba</option>
                          <option value="47">47 - Ghardaïa</option>
                          <option value="11">11 - Tamanrasset</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">
                          Delivery Mode
                        </label>
                        <select
                          value={deliveryType}
                          onChange={(e) => setDeliveryType(e.target.value as any)}
                          className="w-full bg-neutral-100 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                        >
                          <option value="HOME">HOME (إلى الباب)</option>
                          <option value="STOP_DESK">STOP_DESK (استلام وكالة)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">
                          Weight (kg)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0.1"
                          value={weightKg}
                          onChange={(e) => setWeightKg(e.target.value)}
                          className="w-full bg-neutral-100 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Postal Code search input */}
                {activeEndpoint === 'POSTAL_CODES' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-mono font-bold text-neutral-700 dark:text-neutral-300">
                      Search Commune or Postal Code (البلدية أو الرمز البريدي)
                    </label>
                    <input
                      type="text"
                      value={postalSearchQuery}
                      onChange={(e) => setPostalSearchQuery(e.target.value)}
                      placeholder="e.g. Hydra, Oran, 16000, 31000"
                      className="w-full bg-neutral-100 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                    />
                  </div>
                )}

                {/* Wilayas endpoint info */}
                {activeEndpoint === 'WILAYAS' && (
                  <div className="p-4 bg-neutral-50 dark:bg-[#181818] rounded-xl border border-neutral-200 dark:border-white/5 text-xs text-neutral-600 dark:text-neutral-400 space-y-2">
                    <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#FF0000]" />
                      <span>قائمة الـ 58 ولاية وخيارات التوصيل</span>
                    </div>
                    <p>يعيد هذا الـ Endpoint دليلاً شاملاً لكافة ولايات الجزائر مع مواعيد التسليم المعتمدة وخيارات Stop-Desk و Home Delivery.</p>
                  </div>
                )}

                {/* Run Button */}
                <button
                  onClick={handleExecuteRequest}
                  disabled={consoleLoading}
                  className="w-full py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.99] text-white font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {consoleLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  <span>إرسال الطلب واختبار الاستجابة (Send Request)</span>
                </button>
              </div>

              {/* Right Column: Code Snippet & Live Response Console */}
              <div className="lg:col-span-7 bg-neutral-950 text-white flex flex-col font-mono text-xs">
                {/* Code Language Switcher */}
                <div className="p-3 border-b border-white/10 flex items-center justify-between bg-black/40">
                  <div className="flex items-center gap-2">
                    {(['javascript', 'curl', 'python', 'php'] as CodeLanguage[]).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setSelectedLang(lang)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                          selectedLang === lang
                            ? 'bg-[#FF0000] text-white'
                            : 'text-neutral-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded text-neutral-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer text-[11px]"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>

                {/* Code Preview */}
                <div className="p-4 bg-neutral-900/50 border-b border-white/10 overflow-x-auto text-[11px] leading-relaxed text-neutral-300 font-mono">
                  <pre>{generateSnippet(selectedLang)}</pre>
                </div>

                {/* Console Output Header */}
                <div className="px-4 py-2.5 bg-black/60 border-b border-white/10 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-neutral-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-[#FF0000]" />
                    <span>Response Output (مخرجات الرد)</span>
                  </span>

                  {consoleStatus && (
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                        Status: {consoleStatus} OK
                      </span>
                      {consoleLatency !== null && (
                        <span className="text-neutral-400">
                          {consoleLatency} ms
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Console Output JSON Body */}
                <div className="p-4 flex-1 overflow-auto max-h-80 text-[11px] font-mono leading-relaxed bg-[#080808]">
                  {consoleLoading ? (
                    <div className="py-8 flex items-center justify-center gap-2 text-neutral-400">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#FF0000]" />
                      <span>جاري إرسال الطلب ومعالجة الـ API...</span>
                    </div>
                  ) : consoleResponse ? (
                    <pre className="text-emerald-400">{JSON.stringify(consoleResponse, null, 2)}</pre>
                  ) : (
                    <div className="py-8 text-center text-neutral-500">
                      انقر على «إرسال الطلب واختبار الاستجابة» أعلاه لعرض الاستجابة الحية بصيغة JSON.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* ========================================================
            SECTION 2: LIVE TRANSIT WEATHER MONITOR (OPEN-METEO)
           ======================================================== */}
        <ScrollReveal direction="up" duration={700}>
          <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <CloudSun className="w-5 h-5 text-[#FF0000]" />
                  <h2 className="text-xl font-bold tracking-tight">
                    مراقبة الطرقات الوطنية والطقس اللوجستي المباشر
                  </h2>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  بيانات حية عبر واجهة <span className="font-mono font-bold text-neutral-900 dark:text-white">Open-Meteo Weather API</span> لمتابعة حالة الطرقات والمحاور الرابطة بين العاصمة والولايات.
                </p>
              </div>

              <button
                onClick={loadTransitWeather}
                disabled={weatherLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-[#202020] dark:hover:bg-[#2a2a2a] text-xs font-mono rounded-lg transition-all cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
                <span>تحديث الحالة الجوية</span>
              </button>
            </div>

            {/* Grid of logistics hub weather cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {corridorWeather.map((hub) => (
                <div
                  key={hub.hubId}
                  className="bg-neutral-50 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-white/5 rounded-xl p-4 space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#FF0000]/10 text-[#FF0000] border border-[#FF0000]/20">
                        ولاية {hub.wilayaCode}
                      </span>
                      <h4 className="font-bold text-sm text-neutral-900 dark:text-white mt-1">
                        {hub.hubNameAr}
                      </h4>
                      <p className="text-[11px] text-neutral-500 font-mono">
                        {hub.hubNameFr}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl font-black text-neutral-900 dark:text-white font-mono">
                        {hub.temperature}°C
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-neutral-600 dark:text-neutral-300 font-sans border-t border-neutral-200 dark:border-white/10 pt-2 flex items-center justify-between">
                    <span className="text-[11px]">{hub.conditionAr}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold">
                      {hub.transitStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* ========================================================
            SECTION 3: ALGERIA POSTAL CODES FINDER & CURRENCY CONVERTER
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Algerian Postal Codes & Communes Lookup */}
          <div className="lg:col-span-7 bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-7 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-[#FF0000]" />
                <h3 className="text-lg font-bold">
                  دليل الرموز البريدية والبلديات (58 ولاية)
                </h3>
              </div>
              <span className="text-xs font-mono text-neutral-500">Algérie Poste Directory</span>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              أداة مخصصة للمتاجر للتحقق من عنوان الزبون والرمز البريدي الدقيق لضمان وصول الشحنة دون تأخير.
            </p>

            <div className="relative">
              <input
                type="text"
                value={postalSearchQuery}
                onChange={(e) => handlePostalSearch(e.target.value)}
                placeholder="ابحث باسم البلدية أو الرمز البريدي (مثلاً: حيدرة، بئر الجير، 16000، 31000)..."
                className="w-full bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-4 py-3 text-xs font-mono text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            {/* Communes results list */}
            <div className="divide-y divide-neutral-200 dark:divide-white/5 max-h-64 overflow-y-auto rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0E0E0E]">
              {postalSearchResults.length > 0 ? (
                postalSearchResults.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-xs hover:bg-neutral-100 dark:hover:bg-white/5 transition-colors">
                    <div>
                      <span className="font-bold text-neutral-900 dark:text-white">{item.communeAr}</span>
                      <span className="text-neutral-500 font-mono text-[11px] mx-2">({item.communeFr})</span>
                      <span className="text-neutral-400 text-[11px]">ولاية {item.wilayaAr} ({item.wilayaCode})</span>
                    </div>
                    <span className="font-mono font-bold text-[#FF0000] bg-[#FF0000]/10 px-2.5 py-1 rounded-md text-xs border border-[#FF0000]/20">
                      {item.codePostal}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-neutral-400">
                  لا توجد نتائج مطابقة لبحثك. يرجى تجربة اسم ولاية أو رمز بريدي آخر.
                </div>
              )}
            </div>
          </div>

          {/* E-Commerce Currency Exchange Converter (Frankfurter API) */}
          <div className="lg:col-span-5 bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-7 shadow-xl space-y-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#FF0000]" />
                <h3 className="text-lg font-bold">
                  محول العملات لمتاجر التجارة الإلكترونية
                </h3>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                بيانات أسعار الصرف الرسمية عبر <span className="font-mono font-bold text-neutral-900 dark:text-white">Frankfurter API</span> لتسعير الواردات ومواد التغليف والتكاليف.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold mb-1 text-neutral-700 dark:text-neutral-300">
                  المبلغ بالعملة الأجنبية
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={currencyAmount}
                    onChange={(e) => setCurrencyAmount(e.target.value)}
                    className="flex-1 bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                  />
                  <select
                    value={currencyBase}
                    onChange={(e) => setCurrencyBase(e.target.value as any)}
                    className="bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-300 dark:border-white/15 rounded-xl px-3 py-2 text-xs font-mono font-bold text-neutral-900 dark:text-white focus:outline-none focus:border-[#FF0000]"
                  >
                    <option value="EUR">EUR (€)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              {/* Conversion Result Display Card */}
              <div className="p-5 bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-200 dark:border-white/10 rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-500">
                  <span>المعادل بالدينار الجزائري (DZD):</span>
                  <span>سعر الصرف المرجعي</span>
                </div>

                <div className="text-2xl sm:text-3xl font-black text-[#FF0000] font-mono">
                  {currencyData
                    ? (
                        Number(currencyAmount || 0) *
                        (currencyBase === 'EUR' ? currencyData.rates.DZD : currencyData.rates.DZD / 1.08)
                      ).toLocaleString('fr-DZ', { maximumFractionDigits: 2 })
                    : '14,850.00'}{' '}
                  <span className="text-sm font-bold text-neutral-900 dark:text-white">DZD</span>
                </div>

                <div className="text-[11px] text-neutral-500 font-mono border-t border-neutral-200 dark:border-white/5 pt-2 flex items-center justify-between">
                  <span>1 EUR ≈ 148.50 DZD</span>
                  <span>1 USD ≈ 137.50 DZD</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-neutral-500 font-mono flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF0000]" />
              <span>معدل مرجعي لبنك الجزائر لتسهيل حساب هوامش الربح.</span>
            </div>
          </div>
        </div>

        {/* ========================================================
            SECTION 4: WEBHOOK EVENTS LIFECYCLE
           ======================================================== */}
        <ScrollReveal direction="up" duration={700}>
          <div className="bg-white dark:bg-[#141414] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#FF0000]" />
                <h3 className="text-xl font-bold">
                  أحداث الويب هوك (Webhooks Lifecycle)
                </h3>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                استقبل تحديثات فورية على نظام متجرك بمجرد تغيير حالة الطرد أو تحصيل الأموال.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs font-mono">
              {[
                { event: 'shipment.created', descAr: 'تم تسجيل الطلب في المنصة بنجاح' },
                { event: 'shipment.picked_up', descAr: 'استلام الطرد من مستودع التاجر' },
                { event: 'shipment.en_transit', descAr: 'الطرد في خط النقل الوطني' },
                { event: 'shipment.delivered', descAr: 'تم تسليم الطرد للزبون النهائي' },
                { event: 'payment.settled', descAr: 'تم تسديد مستحقات الـ COD للتاجر' },
              ].map((ev, i) => (
                <div
                  key={i}
                  className="bg-neutral-50 dark:bg-[#0A0A0A] border border-neutral-200 dark:border-white/10 rounded-xl p-4 space-y-2"
                >
                  <span className="text-[10px] font-bold text-[#FF0000] uppercase tracking-wider block">
                    Event #{i + 1}
                  </span>
                  <div className="font-bold text-neutral-900 dark:text-white break-all">
                    {ev.event}
                  </div>
                  <p className="text-[11px] text-neutral-500 font-sans">
                    {ev.descAr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* ========================================================
            SECTION 5: INTEGRATION CTA
           ======================================================== */}
        <ScrollReveal direction="up" duration={600}>
          <div className="bg-[#0C0C0C] text-white rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden border border-white/10 shadow-2xl">
            <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h3 className="text-2xl sm:text-4xl font-black tracking-tight">
                جاهز لربط متجرك مع DROVA Express؟
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                سجل حساب متجرك الآن كشريك تجاري واحصل على الدعم التقني لمساعدتك في إعداد الـ API أو إضافة الـ Plugin على WooCommerce و Shopify.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() => onNavigate('/become-a-partner')}
                  className="px-8 py-4 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] text-white font-bold text-sm uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-red-500/20 flex items-center gap-2 cursor-pointer"
                >
                  <span>طلب حساب شريك تجاري و API Key</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('/for-merchants')}
                  className="px-7 py-4 bg-white/10 hover:bg-white/15 text-white font-semibold text-sm rounded-xl transition-all cursor-pointer"
                >
                  اكتشف مزايا التجار
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>

      </div>
    </div>
  );
};
