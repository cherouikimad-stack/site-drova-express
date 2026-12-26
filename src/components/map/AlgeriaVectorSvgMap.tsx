import React, { useState, useMemo, useRef } from 'react';
import { ALGERIA_SVG_WILAYAS, ALGERIA_SVG_VIEWBOX, WilayaSvgItem } from './algeriaSvgPaths.ts';
import { WilayaData, WilayaStatus } from '../../config/coverage.ts';
import { useSiteContent } from '../../context/SiteContentContext.tsx';
import { useLanguage } from '../../i18n/LanguageContext.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';

interface AlgeriaVectorSvgMapProps {
  selectedWilaya: WilayaData;
  onSelectWilaya: (wilaya: WilayaData) => void;
  selectedRegion?: 'ALL' | 'Centre' | 'Est' | 'Ouest' | 'Sud';
  searchTerm?: string;
  filterStatus?: 'ALL' | WilayaStatus;
}

function computePathCenter(d: string): { x: number; y: number } {
  const matches = d.matchAll(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const m of matches) {
    const x = Number.parseFloat(m[1]);
    const y = Number.parseFloat(m[2]);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!Number.isFinite(minX)) return { x: 480, y: 480 };
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
}

export const AlgeriaVectorSvgMap: React.FC<AlgeriaVectorSvgMapProps> = ({
  selectedWilaya,
  onSelectWilaya,
  selectedRegion = 'ALL',
  searchTerm = '',
  filterStatus = 'ALL',
}) => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const { wilayas, agencies } = useSiteContent();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredWilaya, setHoveredWilaya] = useState<{
    svgItem: WilayaSvgItem;
    wilayaData: WilayaData | undefined;
    leftPct: number;
    topPct: number;
  } | null>(null);

  const coverageMap = useMemo(() => {
    const map = new Map<string, WilayaData>();
    wilayas.forEach((w) => {
      map.set(w.code, w);
    });
    return map;
  }, [wilayas]);

  // Accurate bounding-box centroids for all 58 SVG wilaya polygons
  const wilayaCenters = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    for (const item of ALGERIA_SVG_WILAYAS) {
      map.set(item.code, computePathCenter(item.d));
    }
    return map;
  }, []);

  // Unique wilaya codes that currently have at least one OPEN office
  const openOfficeWilayaCodes = useMemo(() => {
    const codes = new Set<string>();
    for (const agency of agencies) {
      if (agency.status === 'OPEN') {
        codes.add(agency.wilayaCode);
      }
    }
    return Array.from(codes);
  }, [agencies]);

  const algerCenter = wilayaCenters.get('16') || { x: 546.7, y: 22.6 };

  const updateTooltipPosition = (item: WilayaSvgItem, e: React.MouseEvent<SVGElement>) => {
    const containerRect = containerRef.current?.getBoundingClientRect();
    const wData = coverageMap.get(item.code);
    if (!containerRect || containerRect.width === 0 || containerRect.height === 0) {
      return;
    }
    const rawLeft = ((e.clientX - containerRect.left) / containerRect.width) * 100;
    const rawTop = ((e.clientY - containerRect.top) / containerRect.height) * 100;
    setHoveredWilaya({
      svgItem: item,
      wilayaData: wData,
      leftPct: Math.min(82, Math.max(18, rawLeft)),
      topPct: Math.min(88, Math.max(10, rawTop)),
    });
  };

  const handleMouseLeave = () => {
    setHoveredWilaya(null);
  };

  const handleClick = (item: WilayaSvgItem) => {
    const wData = coverageMap.get(item.code);
    if (wData) {
      onSelectWilaya(wData);
    }
  };

  const handleKeyDown = (item: WilayaSvgItem, e: React.KeyboardEvent<SVGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick(item);
    }
  };

  const trimmedQuery = searchTerm.trim().toLowerCase();

  return (
    <div
      ref={containerRef}
      className="relative w-full flex flex-col items-center justify-center select-none py-2"
    >
      {/* Interactive SVG Canvas conforming to official 58-wilaya Algeria coordinates */}
      <div className="w-full max-w-2xl relative aspect-[963/964] flex items-center justify-center">
        <svg
          version="1.1"
          id="algeria-58-wilayas-map"
          xmlns="http://www.w3.org/2000/svg"
          viewBox={ALGERIA_SVG_VIEWBOX}
          className="w-full h-full drop-shadow-xl"
          role="img"
          aria-label={language === 'ar' ? 'خريطة تغطية 58 ولاية في الجزائر' : 'Carte de couverture des 58 wilayas en Algérie'}
        >
          <defs>
            <filter id="active-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#FF0000" floodOpacity="0.65" />
            </filter>
          </defs>

          {/* Group of all 58 Wilaya vectors */}
          <g id="wilayas-group">
            {ALGERIA_SVG_WILAYAS.map((item) => {
              const wData = coverageMap.get(item.code);
              const isSelected = selectedWilaya?.code === item.code;
              const isHovered = hoveredWilaya?.svgItem.code === item.code;

              const matchesRegion = selectedRegion === 'ALL' || wData?.region === selectedRegion;
              const matchesStatus = filterStatus === 'ALL' || wData?.status === filterStatus;
              const matchesSearch =
                !trimmedQuery ||
                item.code.includes(trimmedQuery) ||
                item.name.toLowerCase().includes(trimmedQuery) ||
                Boolean(
                  wData &&
                    (wData.nameAr.toLowerCase().includes(trimmedQuery) ||
                      wData.nameFr.toLowerCase().includes(trimmedQuery))
                );

              const isDimmed = !matchesRegion || !matchesStatus || !matchesSearch;

              let fillColor = isDark ? '#3F3F46' : '#1F2937';
              if (isSelected) {
                fillColor = '#FF0000';
              } else if (isHovered) {
                fillColor = '#EF4444';
              } else if (isDimmed) {
                fillColor = isDark ? '#18181B' : '#E5E7EB';
              } else if (wData?.status === 'INACTIVE') {
                fillColor = isDark ? '#27272A' : '#CBD5E1';
              } else if (wData?.status === 'COMING_SOON') {
                fillColor = isDark ? '#92400E' : '#FCD34D';
              } else {
                fillColor = isDark ? '#3F3F46' : '#1F2937';
              }

              const strokeColor =
                isSelected || isHovered
                  ? '#FFFFFF'
                  : isDark
                  ? '#18181B'
                  : '#FFFFFF';

              const strokeWidth = isSelected || isHovered ? 2.2 : 1;

              const displayLabel = wData
                ? `${wData.code} - ${language === 'ar' ? wData.nameAr : wData.nameFr}`
                : `${item.code} - ${item.name}`;

              return (
                <path
                  key={item.code}
                  id={`wilaya-${item.id}`}
                  d={item.d}
                  role="button"
                  tabIndex={0}
                  aria-label={displayLabel}
                  aria-pressed={isSelected}
                  className="transition-colors duration-150 cursor-pointer focus:outline-none"
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={isSelected ? 'url(#active-glow)' : undefined}
                  opacity={isDimmed ? 0.3 : 1}
                  onMouseEnter={(e: React.MouseEvent<SVGElement>) => updateTooltipPosition(item, e)}
                  onMouseMove={(e: React.MouseEvent<SVGElement>) => updateTooltipPosition(item, e)}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => handleClick(item)}
                  onKeyDown={(e: React.KeyboardEvent<SVGElement>) => handleKeyDown(item, e)}
                />
              );
            })}
          </g>

          {/* Office Hub Markers placed at true polygon centers */}
          <g id="office-markers" pointerEvents="none">
            {openOfficeWilayaCodes.map((code) => {
              if (code === '16') return null;
              const center = wilayaCenters.get(code);
              if (!center) return null;
              const isDimmed =
                selectedRegion !== 'ALL' && coverageMap.get(code)?.region !== selectedRegion;
              return (
                <g key={code} opacity={isDimmed ? 0.25 : 1}>
                  <circle
                    cx={center.x}
                    cy={center.y}
                    r="6"
                    fill="#FF0000"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </g>
              );
            })}

            {/* Alger Central Hub (Code 16) with true SVG pulsing animation */}
            <g opacity={selectedRegion !== 'ALL' && selectedRegion !== 'Centre' ? 0.3 : 1}>
              <circle cx={algerCenter.x} cy={algerCenter.y} r="8" fill="#FF0000" opacity="0.45">
                <animate attributeName="r" from="7" to="24" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.65" to="0" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <circle
                cx={algerCenter.x}
                cy={algerCenter.y}
                r="7"
                fill="#FF0000"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Floating Tooltip Overlay positioned cleanly over the hovered wilaya (zero layout jump) */}
      {hoveredWilaya && (
        <div
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full px-3.5 py-2 bg-neutral-950/95 text-white text-xs rounded-xl shadow-2xl border border-white/15 flex items-center gap-2.5 whitespace-nowrap"
          style={{
            left: `${hoveredWilaya.leftPct}%`,
            top: `${Math.max(12, hoveredWilaya.topPct - 3)}%`,
          }}
        >
          <span className="w-6 h-6 rounded-lg bg-[#FF0000] text-white font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
            {hoveredWilaya.svgItem.code}
          </span>
          <div>
            <div className="font-bold text-white flex items-center gap-1.5">
              <span>
                {language === 'ar'
                  ? hoveredWilaya.wilayaData?.nameAr || hoveredWilaya.svgItem.name
                  : hoveredWilaya.wilayaData?.nameFr || hoveredWilaya.svgItem.name}
              </span>
              <span className="text-neutral-400 font-mono text-[10px]">
                ({hoveredWilaya.wilayaData?.nameFr || hoveredWilaya.svgItem.name})
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-neutral-300 mt-0.5">
              <span>{hoveredWilaya.wilayaData?.region || 'DZ'}</span>
              <span>•</span>
              <span
                className={
                  hoveredWilaya.wilayaData?.status === 'ACTIVE'
                    ? 'text-emerald-400 font-bold'
                    : hoveredWilaya.wilayaData?.status === 'COMING_SOON'
                    ? 'text-amber-400 font-bold'
                    : 'text-neutral-400 font-bold'
                }
              >
                {hoveredWilaya.wilayaData?.status === 'ACTIVE'
                  ? language === 'ar' ? 'مغطاة' : 'Active'
                  : hoveredWilaya.wilayaData?.status === 'COMING_SOON'
                  ? language === 'ar' ? 'قريباً' : 'Bientôt'
                  : language === 'ar' ? 'غير متاحة حالياً' : 'Indisponible'}
              </span>
              {hoveredWilaya.wilayaData && hoveredWilaya.wilayaData.agencies > 0 && (
                <>
                  <span>•</span>
                  <span className="text-white font-semibold">
                    {language === 'ar'
                      ? `${hoveredWilaya.wilayaData.agencies} مكتب`
                      : `${hoveredWilaya.wilayaData.agencies} bureau(x)`}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
