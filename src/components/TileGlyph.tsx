import React from 'react';
import { SpecialType, TileColor } from '../types/game';

interface GlazeGlyphProps {
  color: TileColor;
  className?: string;
}

/**
 * Distinct geometric kiln glyphs paired with each glaze color so gameplay is
 * 100% colorblind-accessible (never hue-only signaling).
 */
export const GlazeGlyph: React.FC<GlazeGlyphProps> = ({ color, className = 'w-6 h-6' }) => {
  switch (color) {
    case 'cobalt':
      // Wave crest
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 14.5C5.5 11.5 8 11.5 10 14.5C12 17.5 14.5 17.5 16.5 14.5C18 12.2 19.5 12 20.5 13.2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M5 9.5C7 6.8 9.5 6.8 11.5 9.5C13.5 12.2 16 12.2 18 9.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>
      );
    case 'amber':
      // Sunburst
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <path
            d="M12 3.2V5.6M12 18.4V20.8M3.2 12H5.6M18.4 12H20.8M5.8 5.8L7.5 7.5M16.5 16.5L18.2 18.2M18.2 5.8L16.5 7.5M7.5 16.5L5.8 18.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'jade':
      // Botanical leaf
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M19 5C12.5 5 7.2 8.2 5.8 14.5C5.5 16 6 17.8 7.5 18.5C13.8 17.5 18.2 12.6 19 5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <path
            d="M6.5 18L14 10.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cinnabar':
      // Kiln flame diamond
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.5L19 12L12 20.5L5 12L12 3.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <path d="M12 8.2L15 12L12 15.8L9 12L12 8.2Z" fill="currentColor" />
        </svg>
      );
    case 'plum':
      // Crescent moon
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M16.8 14.9A6.6 6.6 0 0 1 9.1 7.2a6.8 6.8 0 1 0 7.7 7.7Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.25"
          />
        </svg>
      );
  }
};

interface SpecialGlyphProps {
  special: SpecialType;
  className?: string;
}

export const SpecialGlyph: React.FC<SpecialGlyphProps> = ({ special, className = 'w-7 h-7' }) => {
  if (special === 'line_h') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
        <path d="M3 14H25" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M8 9L3 14L8 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20 9L25 14L20 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14" cy="14" r="3" fill="currentColor" />
      </svg>
    );
  }
  if (special === 'line_v') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
        <path d="M14 3V25" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M9 8L14 3L19 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 20L14 25L19 20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14" cy="14" r="3" fill="currentColor" />
      </svg>
    );
  }
  if (special === 'bomb') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
        <circle cx="14" cy="15" r="7.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.3" />
        <circle cx="14" cy="15" r="3.2" fill="currentColor" />
        <path d="M14 4V7.5M19 5.5L17.5 8.5M9 5.5L10.5 8.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (special === 'prism') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
        <polygon
          points="14,2.5 24,9.5 20.5,22.5 7.5,22.5 4,9.5"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <polygon points="14,6.5 19.5,14 14,21.5 8.5,14" fill="currentColor" />
      </svg>
    );
  }
  return null;
};

export const CrateGlyph: React.FC<{ hp: number }> = ({ hp }) => (
  <svg viewBox="0 0 40 40" fill="none" className="w-full h-full" aria-hidden="true">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="6"
      fill={hp >= 2 ? '#5C4433' : '#4A3A2E'}
      stroke={hp >= 2 ? '#D4A373' : '#9C7B5E'}
      strokeWidth={hp >= 2 ? '2.4' : '1.6'}
    />
    <path d="M9 9H31V31H9V9Z" stroke="#E6CCB2" strokeOpacity={hp >= 2 ? 0.45 : 0.25} strokeWidth="1.2" />
    {hp >= 2 ? (
      <>
        <circle cx="10" cy="10" r="1.8" fill="#F59E0B" />
        <circle cx="30" cy="10" r="1.8" fill="#F59E0B" />
        <circle cx="10" cy="30" r="1.8" fill="#F59E0B" />
        <circle cx="30" cy="30" r="1.8" fill="#F59E0B" />
        <path d="M15 20H25M20 15V25" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      </>
    ) : (
      <path
        d="M11 12L18 19L15 24L22 29M27 11L21 17"
        stroke="#1C1410"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

export const BasaltWallGlyph: React.FC = () => (
  <svg viewBox="0 0 40 40" fill="none" className="w-full h-full" aria-hidden="true">
    <rect x="2" y="2" width="36" height="36" rx="7" fill="#171E28" stroke="#475569" strokeWidth="1.6" />
    <path d="M8 10L20 6L32 10V30L20 34L8 30V10Z" fill="#232D3B" stroke="#64748B" strokeOpacity="0.6" strokeWidth="1.3" />
    <path d="M12 15L20 12L28 15M12 25L20 28L28 25" stroke="#94A3B8" strokeOpacity="0.45" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="20" cy="20" r="2.2" fill="#64748B" />
  </svg>
);

export const EmberKegGlyph: React.FC<{ fuse: number }> = ({ fuse }) => {
  const urgent = fuse <= 1;
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 40 40" fill="none" className="w-full h-full" aria-hidden="true">
        <rect
          x="4"
          y="5"
          width="32"
          height="31"
          rx="8"
          fill={urgent ? '#5C1919' : '#451A12'}
          stroke={urgent ? '#FB7185' : '#F59E0B'}
          strokeWidth={urgent ? '2.4' : '1.8'}
        />
        <path d="M8 14H32M8 26H32" stroke="#D97706" strokeWidth="1.6" strokeOpacity="0.7" />
        <circle cx="20" cy="20" r="6" fill={urgent ? '#F43F5E' : '#F97316'} fillOpacity="0.32" />
        <path d="M20 3V8" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="20" cy="3" r="2" fill={urgent ? '#FDA4AF' : '#FBBF24'} />
      </svg>
      <span
        className={`absolute font-mono-num text-xs sm:text-sm font-extrabold drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
          urgent ? 'text-rose-200' : 'text-amber-200'
        }`}
      >
        {fuse}
      </span>
    </div>
  );
};

export const AshVeilOverlay: React.FC = () => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    className="pointer-events-none absolute inset-0 w-full h-full z-20"
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="1.5"
      width="37"
      height="37"
      rx="9"
      fill="#0B0E14"
      fillOpacity="0.58"
      stroke="#94A3B8"
      strokeWidth="1.8"
      strokeDasharray="4 2"
    />
    <path
      d="M8 12L17 20L10 30M32 10L23 19L30 30M15 8L25 32"
      stroke="#CBD5E1"
      strokeOpacity="0.75"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const SunstoneLogoMark: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="40" height="40" rx="10" fill="#18202C" stroke="#D97706" strokeWidth="1.8" />
    <path d="M24 9L37 24L24 39L11 24L24 9Z" fill="#F59E0B" fillOpacity="0.16" stroke="#F59E0B" strokeWidth="1.8" />
    <circle cx="24" cy="24" r="5.5" fill="#FBBF24" />
    <path d="M24 13V16M24 32V35M13 24H16M32 24H35" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const TrophyGlyph: React.FC<{ accentHex?: string; className?: string }> = ({
  accentHex = '#FBBF24',
  className = 'w-9 h-9',
}) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 8H28V16C28 20.4 24.4 24 20 24C15.6 24 12 20.4 12 16V8Z"
      fill={accentHex}
      fillOpacity="0.22"
      stroke={accentHex}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M12 10H7.5C7.5 14.5 9 17 12 17.5M28 10H32.5C32.5 14.5 31 17 28 17.5"
      stroke={accentHex}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path d="M20 24V30M14 33H26" stroke={accentHex} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="20" cy="14" r="2.3" fill={accentHex} />
  </svg>
);
