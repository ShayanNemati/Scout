import React from 'react';
import type { CardSize } from './ScoutCard';

interface CardBackProps {
  size?: CardSize;
  className?: string;
  showPointBadge?: boolean;
}

const BACK_SIZES: Record<CardSize, string> = {
  xs: 'w-[30px] h-[46px] rounded-[5px] p-[2px]',
  sm: 'w-[44px] h-[68px] rounded-[7px] p-[2.5px]',
  md: 'w-[60px] h-[94px] rounded-[9px] p-[3px]',
  lg: 'w-[78px] h-[122px] rounded-[10px] p-[4px]',
  xl: 'w-[98px] h-[152px] rounded-[12px] p-[5px]',
};

/**
 * Authentic Oink Games Scout card back:
 * Deep warm slate-teal with cream border, geometric vintage circus stripes,
 * and a centered "+1" diamond medallion symbolizing captured VP cards.
 */
export const CardBack: React.FC<CardBackProps> = ({
  size = 'sm',
  className = '',
  showPointBadge = false,
}) => {
  return (
    <div
      className={`relative shrink-0 bg-[#f6eedc] card-linen shadow-card overflow-hidden ${BACK_SIZES[size]} ${className}`}
      aria-hidden="true"
    >
      <div className="relative w-full h-full rounded-[4px] bg-[#2c4452] overflow-hidden flex items-center justify-center">
        {/* Diagonal vintage awning stripes */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #e5c377 0px, #e5c377 4px, transparent 4px, transparent 10px)',
          }}
        />
        {/* Inner delicate cream border */}
        <div className="absolute inset-[10%] border border-[#f5e7c8]/45 rounded-[2px]" />
        {/* Central circus diamond emblem */}
        <div className="relative z-10 flex items-center justify-center w-[56%] aspect-square rotate-45 bg-[#d9a848] rounded-[2px] shadow-sm border border-[#faf4e6]/80">
          <div className="-rotate-45 flex items-center justify-center text-[#24180f] font-extrabold leading-none">
            {showPointBadge ? (
              <span className="text-[10px] sm:text-xs tabular-nums">+1</span>
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-[#2c4452]" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
