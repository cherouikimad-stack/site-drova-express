import React from 'react';
import { useTheme } from '../../context/ThemeContext.tsx';

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'dark' | 'light' | 'auto';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  showTagline = false,
  size = 'md',
  variant = 'auto',
}) => {
  const { isDark } = useTheme();

  // Height configurations corresponding to sizes
  const heightClasses = {
    sm: 'h-6 sm:h-7',
    md: 'h-8 sm:h-9',
    lg: 'h-11 sm:h-14',
    xl: 'h-16 sm:h-20',
  }[size];

  // In auto mode: if dark mode, use white text logo; if light mode, use black text logo
  let activeVariant = variant;
  if (activeVariant === 'auto') {
    activeVariant = isDark ? 'dark' : 'light';
  }

  const logoSrc = activeVariant === 'light'
    ? '/drova-logo-transparent.png'
    : '/drova-logo-white-transparent.png';

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <div className="inline-flex items-center">
        {/* Official DROVA Express Transparent Logo */}
        <img
          src={logoSrc}
          alt="DROVA Express - Nothing is far away"
          className={`${heightClasses} w-auto object-contain transition-opacity hover:opacity-95`}
          loading="eager"
        />
      </div>

      {showTagline && (
        <span className="text-[10px] sm:text-xs font-bold tracking-[0.22em] text-[#FF0000] uppercase mt-1">
          NOTHING IS FAR AWAY
        </span>
      )}
    </div>
  );
};
