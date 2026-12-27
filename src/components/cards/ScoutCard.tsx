import React from 'react';
import { getActiveValue, getInactiveValue, type CardInstance } from '../../game/types';
import { CircusIcon, SCOUT_VALUE_THEMES } from './CircusIcon';

export type CardSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ScoutCardProps {
  card: CardInstance;
  size?: CardSize;
  selected?: boolean;
  highlighted?: boolean;
  dimmed?: boolean;
  invalid?: boolean;
  showAltProminent?: boolean;
  highContrast?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<
  CardSize,
  {
    root: string;
    num: string;
    altNum: string;
    badge: string;
    altBadge: string;
    icon: string;
    smallIcon: string;
    radius: string;
    pad: string;
  }
> = {
  xs: {
    root: 'w-[42px] h-[66px]',
    num: 'text-[13px]',
    altNum: 'text-[9px]',
    badge: 'w-5 h-5 rounded-full',
    altBadge: 'w-3.5 h-3.5 rounded-full',
    icon: 'w-5 h-5',
    smallIcon: 'w-3 h-3',
    radius: 'rounded-[6px]',
    pad: 'p-[2px]',
  },
  sm: {
    root: 'w-[58px] h-[91px]',
    num: 'text-[17px]',
    altNum: 'text-[11px]',
    badge: 'w-[26px] h-[26px] rounded-full',
    altBadge: 'w-4 h-4 rounded-full',
    icon: 'w-7 h-7',
    smallIcon: 'w-4 h-4',
    radius: 'rounded-[8px]',
    pad: 'p-[3px]',
  },
  md: {
    root: 'w-[74px] h-[116px]',
    num: 'text-[22px]',
    altNum: 'text-[13px]',
    badge: 'w-8 h-8 rounded-full',
    altBadge: 'w-[22px] h-[22px] rounded-full',
    icon: 'w-9 h-9',
    smallIcon: 'w-5 h-5',
    radius: 'rounded-[10px]',
    pad: 'p-[3.5px]',
  },
  lg: {
    root: 'w-[86px] h-[134px]',
    num: 'text-[26px]',
    altNum: 'text-[15px]',
    badge: 'w-9 h-9 rounded-full',
    altBadge: 'w-6 h-6 rounded-full',
    icon: 'w-11 h-11',
    smallIcon: 'w-6 h-6',
    radius: 'rounded-[11px]',
    pad: 'p-[4px]',
  },
  xl: {
    root: 'w-[104px] h-[162px]',
    num: 'text-[32px]',
    altNum: 'text-[18px]',
    badge: 'w-11 h-11 rounded-full',
    altBadge: 'w-7 h-7 rounded-full',
    icon: 'w-13 h-13',
    smallIcon: 'w-7 h-7',
    radius: 'rounded-[12px]',
    pad: 'p-[5px]',
  },
};

/**
 * Faithful recreation of the physical Oink Games SCOUT card:
 * - Standard American proportions (57 × 89 mm)
 * - Dual-indexed split face (active value on top-left, opposite value inverted bottom-right)
 * - Authentic flat circus-spectrum color blocks + clean minimalist act illustrations
 * - Warm off-white border with subtle linen grain
 */
export const ScoutCard: React.FC<ScoutCardProps> = ({
  card,
  size = 'md',
  selected = false,
  highlighted = false,
  dimmed = false,
  invalid = false,
  showAltProminent = false,
  highContrast = false,
  interactive = false,
  onClick,
  className = '',
}) => {
  const active = getActiveValue(card);
  const alt = getInactiveValue(card);
  const topTheme = SCOUT_VALUE_THEMES[active] ?? SCOUT_VALUE_THEMES[1];
  const botTheme = SCOUT_VALUE_THEMES[alt] ?? SCOUT_VALUE_THEMES[2];
  const s = SIZE_CLASSES[size];

  const shadowClass = selected
    ? 'shadow-card-lifted'
    : invalid
    ? 'shadow-[0_10px_22px_rgba(0,0,0,0.45),0_0_0_2px_rgba(220,76,62,0.92)]'
    : highlighted
    ? 'shadow-[0_12px_24px_rgba(0,0,0,0.48),0_0_0_2px_rgba(223,181,94,0.75)]'
    : 'shadow-card';

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={`Scout card: ${active} on top, ${alt} on bottom`}
      onClick={onClick}
      onKeyDown={
        interactive && onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={[
        'relative select-none overflow-hidden bg-[#faf4e6] card-linen shrink-0 transition-shadow duration-150',
        s.root,
        s.radius,
        s.pad,
        shadowClass,
        interactive ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb55e]' : '',
        dimmed ? 'opacity-55 saturate-75' : '',
        className,
      ].join(' ')}
    >
      {/* Inner dual-split face */}
      <div className={`relative w-full h-full overflow-hidden flex flex-col ${s.radius === 'rounded-[12px]' ? 'rounded-[9px]' : s.radius === 'rounded-[11px]' ? 'rounded-[8px]' : s.radius === 'rounded-[10px]' ? 'rounded-[7px]' : s.radius === 'rounded-[8px]' ? 'rounded-[5px]' : 'rounded-[4px]'}`}>
        {/* Top (active) half */}
        <div
          className="relative flex-[62] w-full flex flex-col justify-between overflow-hidden"
          style={{
            backgroundColor: topTheme.bg,
            color: topTheme.bg,
          }}
        >
          {/* Subtle diagonal vintage circus stripe band */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.14]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, #fff 0px, #fff 4px, transparent 4px, transparent 10px)',
            }}
          />

          {/* Top-left active corner badge — ultra readable in tight card fans */}
          <div className="relative z-10 flex items-start justify-between p-[6%]">
            <div
              className={`${s.badge} flex items-center justify-center font-extrabold leading-none tabular-nums shadow-sm`}
              style={{
                backgroundColor: highContrast ? '#ffffff' : topTheme.badgeBg,
                color: highContrast ? '#111111' : topTheme.badgeInk,
                border: highContrast ? '1.5px solid #111' : 'none',
              }}
            >
              <span className={`${s.num} tracking-tighter`}>{active}</span>
            </div>

            {/* Subtle top-right pip matching Oink Games balance */}
            <div
              className="w-1.5 h-1.5 rounded-full mt-1 mr-0.5 opacity-60"
              style={{ backgroundColor: topTheme.accent }}
            />
          </div>

          {/* Minimalist circus performer emblem centered */}
          <div className="relative z-10 flex-1 flex items-center justify-center -mt-2 pb-1">
            <CircusIcon
              value={active}
              color={topTheme.accent}
              className={`${s.icon} drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]`}
            />
          </div>
        </div>

        {/* Clean crisp Oink Games cream divider band */}
        <div className="relative h-[3px] w-full bg-[#faf4e6] shrink-0 flex items-center justify-center">
          <div className="w-2.5 h-[5px] rounded-full bg-[#faf4e6] border border-[#2a1d0d]/15" />
        </div>

        {/* Bottom (opposite, rotated 180°) half */}
        <div
          className={`relative flex-[38] w-full overflow-hidden flex items-center justify-between px-[8%] ${
            showAltProminent ? 'opacity-100' : 'opacity-92'
          }`}
          style={{
            backgroundColor: botTheme.bg,
            color: botTheme.bg,
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.1]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, #fff 0px, #fff 3px, transparent 3px, transparent 8px)',
            }}
          />
          <div className="relative z-10 rotate-180 opacity-85">
            <CircusIcon value={alt} color={botTheme.accent} className={s.smallIcon} />
          </div>
          <div
            className={`relative z-10 ${s.altBadge} rotate-180 flex items-center justify-center font-extrabold leading-none tabular-nums shadow-sm`}
            style={{
              backgroundColor: highContrast ? '#ffffff' : botTheme.badgeBg,
              color: highContrast ? '#111111' : botTheme.badgeInk,
            }}
          >
            <span className={`${s.altNum} tracking-tighter`}>{alt}</span>
          </div>
        </div>
      </div>

      {/* Subtle golden sheen on selected card */}
      {selected && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-transparent via-white/10 to-[#ffe9a8]/28" />
      )}
    </div>
  );
};
