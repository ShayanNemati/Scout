import React from 'react';
import { Sparkles, Star } from 'lucide-react';

interface ScoutChipProps {
  count: number;
  label?: string;
  size?: 'sm' | 'md';
  dimmed?: boolean;
}

/**
 * Tactile wooden/cardboard Scout VP chip inspired by physical Oink Games tokens.
 */
export const ScoutChip: React.FC<ScoutChipProps> = ({
  count,
  label,
  size = 'sm',
  dimmed = false,
}) => {
  const dim = size === 'sm' ? 'w-6 h-6 text-[11px]' : 'w-8 h-8 text-xs';
  return (
    <div
      className={`inline-flex items-center gap-1.5 ${dimmed ? 'opacity-45' : ''}`}
      title={label ?? `${count} Scout chip${count === 1 ? '' : 's'}`}
    >
      <div
        className={`${dim} rounded-full flex items-center justify-center font-extrabold text-[#2a1a0d] shadow-[0_2px_6px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,250,230,0.85),inset_0_-2px_0_rgba(110,72,18,0.4)] border border-[#f5dfa4]/80`}
        style={{
          background: 'radial-gradient(circle at 35% 30%, #f1d484 0%, #c99636 72%, #9e6f1d 100%)',
        }}
      >
        <Star className={size === 'sm' ? 'w-3 h-3 fill-[#2a1a0d]' : 'w-3.5 h-3.5 fill-[#2a1a0d]'} />
      </div>
      <span className="font-bold text-[#f6e7c5] tabular-nums text-xs sm:text-sm leading-none">
        {count}
      </span>
    </div>
  );
};

interface ScoutAndShowBadgeProps {
  available: boolean;
  compact?: boolean;
  active?: boolean;
}

/**
 * Distinct crimson-and-gold octagonal/pill Scout & Show double-action token.
 */
export const ScoutAndShowBadge: React.FC<ScoutAndShowBadgeProps> = ({
  available,
  compact = false,
  active = false,
}) => {
  return (
    <div
      className={[
        'inline-flex items-center gap-1 rounded-full font-bold tracking-tight transition-all duration-150',
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]',
        available
          ? active
            ? 'bg-gradient-to-b from-[#e86d57] to-[#b93a2a] text-[#fff8ee] ring-2 ring-[#f3d17e] shadow-md'
            : 'bg-gradient-to-b from-[#c94a39] to-[#8d2a1e] text-[#fdf4e7] border border-[#f0c874]/60 shadow-sm'
          : 'bg-[#2a1c13]/70 text-[#b7a189]/60 border border-[#7c6045]/30 line-through',
      ].join(' ')}
      title={available ? 'Scout & Show token ready (once per round)' : 'Scout & Show token used'}
    >
      <Sparkles className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      <span>S&amp;S</span>
    </div>
  );
};
