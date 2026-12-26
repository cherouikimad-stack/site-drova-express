import React, { useState } from 'react';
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

export const AlgeriaVectorSvgMap: React.FC<AlgeriaVectorSvgMapProps> = ({
  selectedWilaya,
  onSelectWilaya,
  selectedRegion = 'ALL',
  searchTerm = '',
  filterStatus = 'ALL',
}) => {
  const { language, isRtl } = useLanguage();
  const { isDark } = useTheme();
  const { wilayas } = useSiteContent();
  const [hoveredWilaya, setHoveredWilaya] = useState<{
    svgItem: WilayaSvgItem;
    wilayaData: WilayaData | undefined;
    x: number;
    y: number;
  } | null>(null);

  // Quick lookup dictionary from code to live coverage data
  const coverageMap = React.useMemo(() => {
    const map = new Map<string, WilayaData>();
    wilayas.forEach((w) => {
      map.set(w.code, w);
    });
    return map;
  }, [wilayas]);

  const handleMouseEnter = (item: WilayaSvgItem, e: React.MouseEvent<SVGElement>) => {
    const wData = coverageMap.get(item.code);
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredWilaya({
      svgItem: item,
      wilayaData: wData,
      x: rect.left + rect.width / 2,
      y: rect.top,
    });
  };

  const handleMouseLeave = () => {
    setHoveredWilaya(null);
  };

  const handleClick = (item: WilayaSvgItem) => {
    const wData = coverageMap.get(item.code);
    if (wData) {
      onSelectWilaya(wData);
    } else {
      // Fallback
      onSelectWilaya({
        code: item.code,
        nameAr: item.name,
        nameFr: item.name,
        region: 'Centre',
        status: 'ACTIVE',
        agencies: 1,
        homeDelivery: true,
        stopDesk: true,
        lat: 36,
        lng: 3,
        mapX: 250,
        mapY: 250,
      });
    }
  };

  return (
    <div className="relative w-full flex flex-col items-center justify-center select-none overflow-hidden py-2">
      {/* Interactive SVG Canvas conforming to high-resolution authentic Algeria coordinates */}
      <div className="w-full max-w-2xl relative aspect-[963/964] flex items-center justify-center">
        <svg
          version="1.1"
          id="algeria-58-wilayas-map"
          xmlns="http://www.w3.org/2000/svg"
          viewBox={ALGERIA_SVG_VIEWBOX}
          className="w-full h-full drop-shadow-xl"
          style={{ maxHeight: '680px' }}
        >
          <defs>
            <filter id="active-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#FF0000" floodOpacity="0.7" />
            </filter>
          </defs>

          {/* Group of all 58 Wilaya vectors */}
          <g id="wilayas-group">
            {ALGERIA_SVG_WILAYAS.map((item) => {
              const wData = coverageMap.get(item.code);
              const isSelected = selectedWilaya?.code === item.code;
              const isHovered = hoveredWilaya?.svgItem.code === item.code;

              // Check filter states
              const matchesRegion = selectedRegion === 'ALL' || wData?.region === selectedRegion;
              const matchesStatus =
                filterStatus === 'ALL' || wData?.status === filterStatus;
              const matchesSearch =
                !searchTerm.trim() ||
                item.code.includes(searchTerm) ||
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (wData &&
                  (wData.nameAr.includes(searchTerm) ||
                    wData.nameFr.toLowerCase().includes(searchTerm.toLowerCase())));

              const isDimmed = !matchesRegion || !matchesStatus || (!matchesSearch && searchTerm.trim() !== '');

              // Color resolution
              let fillColor = '#222222';
              if (isSelected) {
                fillColor = '#FF0000';
              } else if (isHovered) {
                fillColor = '#FF2222';
              } else if (isDimmed) {
                fillColor = isDark ? '#141414' : '#E5E7EB';
              } else if (wData?.status === 'INACTIVE') {
                fillColor = isDark ? '#181818' : '#E2E8F0';
              } else if (wData?.status === 'COMING_SOON') {
                fillColor = isDark ? '#3B2F12' : '#FDE68A';
              } else {
                // Active wilayas
                fillColor = isDark ? '#262626' : '#1F2937';
              }

              // Stroke color
              const strokeColor = isSelected
                ? '#FFFFFF'
                : isHovered
                ? '#FFFFFF'
                : isDark
                ? '#383838'
                : '#FFFFFF';

              const strokeWidth = isSelected || isHovered ? 1.6 : 0.8;

              return (
                <path
                  key={item.code}
                  id={`wilaya-${item.id}`}
                  d={item.d}
                  className="transition-all duration-200 cursor-pointer"
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={isSelected ? 'url(#active-glow)' : undefined}
                  opacity={isDimmed ? 0.35 : 1}
                  onMouseEnter={(e: React.MouseEvent<SVGElement>) => handleMouseEnter(item, e)}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => handleClick(item)}
                />
              );
            })}
          </g>

          {/* Central Hub Pulsing Marker: Alger (Code 16) */}
          <g transform="translate(558, 22)" pointerEvents="none">
            <circle r="12" fill="#FF0000" opacity="0.3" className="animate-ping" />
            <circle r="5" fill="#FF0000" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        </svg>
      </div>

      {/* Interactive Tooltip Card Floating upon Hover */}
      {hoveredWilaya && (
        <div className="mt-3 px-4 py-2.5 bg-neutral-950/90 dark:bg-black/90 backdrop-blur-md text-white text-xs rounded-xl shadow-2xl border border-white/15 flex items-center gap-3 z-30 transition-all animate-in fade-in zoom-in-95 duration-150">
          <span className="w-6 h-6 rounded-lg bg-[#FF0000] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
            {hoveredWilaya.svgItem.code}
          </span>
          <div>
            <div className="font-bold text-white flex items-center gap-2">
              <span>{hoveredWilaya.wilayaData?.nameAr || hoveredWilaya.svgItem.name}</span>
              <span className="text-neutral-400 font-mono text-[11px]">
                ({hoveredWilaya.wilayaData?.nameFr || hoveredWilaya.svgItem.name})
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-neutral-300 mt-0.5">
              <span>المنطقة: {hoveredWilaya.wilayaData?.region || 'DZ'}</span>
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
                  ? 'مغطاة'
                  : hoveredWilaya.wilayaData?.status === 'COMING_SOON'
                  ? 'قريباً'
                  : 'غير متاحة حالياً'}
              </span>
              {hoveredWilaya.wilayaData?.agencies && hoveredWilaya.wilayaData.agencies > 0 ? (
                <>
                  <span>•</span>
                  <span className="text-white font-semibold">
                    {hoveredWilaya.wilayaData.agencies} مكتب مفتوح
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
