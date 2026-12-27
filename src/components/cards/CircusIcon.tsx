import React from 'react';

export interface CardValueTheme {
  bg: string;
  accent: string;
  ink: string;
  badgeBg: string;
  badgeInk: string;
  label: string;
}

/**
 * Faithful Oink Games Scout-inspired 10-color circus palette:
 * Bold flat modernist colors with crisp contrast against warm cream borders.
 */
export const SCOUT_VALUE_THEMES: Record<number, CardValueTheme> = {
  1: {
    bg: '#A9325C',
    accent: '#E8B8C8',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#8C2349',
    label: 'Ringmaster',
  },
  2: {
    bg: '#CE4A38',
    accent: '#F6C6B8',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#A83526',
    label: 'Juggler',
  },
  3: {
    bg: '#DF7A27',
    accent: '#FBE0B5',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#B85D12',
    label: 'Hoop',
  },
  4: {
    bg: '#DCA922',
    accent: '#FFF1B8',
    ink: '#2A1D0D',
    badgeBg: '#2A1D0D',
    badgeInk: '#FCE49A',
    label: 'Tightrope',
  },
  5: {
    bg: '#7DA236',
    accent: '#E0F0B4',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#54731A',
    label: 'Unicycle',
  },
  6: {
    bg: '#2A8E68',
    accent: '#BCEAD7',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#1B684B',
    label: 'Trapeze',
  },
  7: {
    bg: '#1F8597',
    accent: '#BCE8EE',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#135E6C',
    label: 'Acrobat',
  },
  8: {
    bg: '#2B629D',
    accent: '#C4DCF5',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#1D4775',
    label: 'Drummer',
  },
  9: {
    bg: '#594692',
    accent: '#D5CDF2',
    ink: '#FDF8F2',
    badgeBg: '#FDF8F2',
    badgeInk: '#3E2E70',
    label: 'Star Cannon',
  },
  10: {
    bg: '#2D2832',
    accent: '#E5BF6A',
    ink: '#FDF8F2',
    badgeBg: '#E5BF6A',
    badgeInk: '#241E28',
    label: 'Big Top',
  },
};

interface CircusIconProps {
  value: number;
  color: string;
  className?: string;
}

/**
 * Minimalist geometric circus motif SVGs echoing Oink Games' clean flat iconography.
 */
export const CircusIcon: React.FC<CircusIconProps> = ({ value, color, className = '' }) => {
  switch (value) {
    case 1: // Top Hat
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="12" y="9" width="16" height="17" rx="2" fill={color} />
          <rect x="12" y="21" width="16" height="4" fill="currentColor" opacity="0.35" />
          <rect x="6" y="26" width="28" height="4.5" rx="2.2" fill={color} />
        </svg>
      );
    case 2: // Juggling Balls
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="13" cy="23" r="5" fill={color} />
          <circle cx="27" cy="23" r="5" fill={color} />
          <circle cx="20" cy="12" r="5" fill={color} />
          <path d="M13 17 Q20 6 27 17" stroke={color} strokeWidth="2" strokeDasharray="3 3" opacity="0.65" />
        </svg>
      );
    case 3: // Hoop & Flame
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="21" r="11" stroke={color} strokeWidth="4" />
          <circle cx="20" cy="21" r="4.5" fill={color} opacity="0.55" />
          <path d="M20 4 L23 11 L17 11 Z" fill={color} />
        </svg>
      );
    case 4: // Tightrope Umbrella
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M6 21 C6 11 34 11 34 21 Z" fill={color} />
          <line x1="20" y1="21" x2="20" y2="32" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <line x1="6" y1="33" x2="34" y2="33" stroke={color} strokeWidth="2.5" opacity="0.55" />
        </svg>
      );
    case 5: // Unicycle Wheel
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="24" r="9.5" stroke={color} strokeWidth="3.5" />
          <circle cx="20" cy="24" r="2.8" fill={color} />
          <line x1="20" y1="9" x2="20" y2="24" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <rect x="14" y="7" width="12" height="3.5" rx="1.7" fill={color} />
        </svg>
      );
    case 6: // Trapeze Bar
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="24" stroke={color} strokeWidth="2.5" />
          <line x1="28" y1="5" x2="28" y2="24" stroke={color} strokeWidth="2.5" />
          <rect x="8" y="23" width="24" height="4.5" rx="2.2" fill={color} />
          <circle cx="20" cy="14" r="4" fill={color} opacity="0.6" />
        </svg>
      );
    case 7: // Acrobat Diamond Ribbon
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path d="M9 28 Q16 10 23 20 T33 10" stroke={color} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="9" cy="28" r="3.2" fill={color} />
          <polygon points="20,6 23,11 20,16 17,11" fill={color} opacity="0.7" />
        </svg>
      );
    case 8: // Circus Drum
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="13" width="24" height="16" rx="2.5" fill={color} />
          <path d="M9 15 L15 27 L20 15 L25 27 L31 15" stroke="currentColor" strokeWidth="2.4" opacity="0.4" />
          <ellipse cx="20" cy="13" rx="12" ry="3.2" fill={color} />
        </svg>
      );
    case 9: // Starburst
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <polygon
            points="20,5 24,14.5 34.5,15.2 26.5,22 29,32.5 20,26.8 11,32.5 13.5,22 5.5,15.2 16,14.5"
            fill={color}
          />
        </svg>
      );
    case 10: // Grand Finale Big-Top Tent
    default:
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <polygon points="20,6 35,28 5,28" fill={color} />
          <polygon points="20,6 27,28 13,28" fill="currentColor" opacity="0.28" />
          <rect x="16" y="21" width="8" height="7" rx="4" fill="currentColor" opacity="0.45" />
          <line x1="20" y1="2" x2="20" y2="7" stroke={color} strokeWidth="2.5" />
          <circle cx="20" cy="3" r="2.2" fill={color} />
        </svg>
      );
  }
};
