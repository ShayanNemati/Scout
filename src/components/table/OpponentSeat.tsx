import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Flame, Layers, Sparkles, Star, Tent } from 'lucide-react';
import type { PlayerState } from '../../game/types';
import { CardBack } from '../cards/CardBack';
import { ScoutAndShowBadge, ScoutChip } from './ChipToken';

interface OpponentSeatProps {
  player: PlayerState;
  isActive: boolean;
  isLeader: boolean;
  isActivePlayOwner: boolean;
  isTwoPlayer: boolean;
  compact?: boolean;
  isThinking?: boolean;
}

export function renderAvatarIcon(icon: string, className = 'w-4 h-4') {
  switch (icon) {
    case 'tent':
      return <Tent className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'star':
    default:
      return <Star className={className} />;
  }
}

export const OpponentSeat: React.FC<OpponentSeatProps> = ({
  player,
  isActive,
  isLeader,
  isActivePlayOwner,
  isTwoPlayer,
  compact = false,
  isThinking = false,
}) => {
  const maxBacks = Math.min(player.hand.length, compact ? 5 : 7);

  return (
    <motion.div
      layout
      animate={{
        scale: isActive ? 1.03 : 1,
      }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className={[
        'relative rounded-2xl transition-all duration-200 border',
        compact ? 'px-2.5 py-2 min-w-[140px]' : 'px-3.5 py-2.5 min-w-[180px] sm:min-w-[210px]',
        isActive
          ? 'bg-[#3d2516]/95 border-[#dfb55e] shadow-[0_8px_26px_rgba(0,0,0,0.5),0_0_0_2px_rgba(223,181,94,0.35),0_0_24px_rgba(223,181,94,0.18)]'
          : isActivePlayOwner
          ? 'bg-[#2c1b11]/88 border-[#c9883b]/65 shadow-[0_6px_18px_rgba(0,0,0,0.42)]'
          : 'bg-[#24160e]/82 border-[#8c643c]/30 shadow-[0_6px_16px_rgba(0,0,0,0.36)]',
      ].join(' ')}
    >
      {/* Active turn subtle indicator pill */}
      {isActive && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#dfb55e] text-[#23150b] text-[10px] font-extrabold uppercase tracking-wider shadow-sm whitespace-nowrap">
          {isThinking ? 'Thinking…' : 'Active Turn'}
        </div>
      )}

      {/* Owner marker when their combo sits in the center */}
      {!isActive && isActivePlayOwner && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#a86a2f] text-[#fdf6e9] text-[10px] font-bold uppercase tracking-wider shadow-sm whitespace-nowrap">
          On Table
        </div>
      )}

      <div className="flex items-center gap-2.5">
        {/* Avatar medallion */}
        <div
          className={`${compact ? 'w-8 h-8' : 'w-9 h-9'} rounded-full flex items-center justify-center text-[#fdf8f1] shrink-0 border-2 border-[#f4e2bd]/60 shadow-inner relative`}
          style={{ backgroundColor: player.color }}
        >
          {renderAvatarIcon(player.avatarIcon, compact ? 'w-3.5 h-3.5' : 'w-4 h-4')}
          {isLeader && (
            <span
              className="absolute -top-2 -right-1 w-4 h-4 rounded-full bg-[#e6be64] text-[#2a1a0d] flex items-center justify-center shadow"
              title="Current Leader"
            >
              <Crown className="w-2.5 h-2.5 fill-current" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#fbf2e1] text-xs sm:text-sm truncate">
              {player.name}
            </span>
            <span className="text-[11px] font-extrabold text-[#e8c675] tabular-nums shrink-0">
              {player.totalScore} pts
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-[10px] sm:text-[11px] text-[#d6bfa0]">
            {player.isAI ? (
              <span className="uppercase tracking-wider text-[#c4a276] font-semibold">
                {player.difficulty} AI
              </span>
            ) : (
              <span className="uppercase tracking-wider text-[#c4a276] font-semibold">
                Player
              </span>
            )}
            <span className="opacity-40">•</span>
            <span className="inline-flex items-center gap-1 tabular-nums" title="Captured cards (+1 each)">
              <Layers className="w-3 h-3 text-[#d9a848]" />
              {player.capturedCards.length}
            </span>
          </div>
        </div>
      </div>

      {/* Opponent hand backs & tokens */}
      <div className="mt-2 pt-2 border-t border-[#d4a44d]/15 flex items-center justify-between gap-2">
        <div className="flex items-center">
          <div className="flex items-center -space-x-4">
            {Array.from({ length: maxBacks }).map((_, idx) => (
              <CardBack
                key={idx}
                size="xs"
                className="w-[22px] h-[34px] rounded-[4px] p-[1.5px] shadow-sm"
              />
            ))}
          </div>
          <span className="ml-2 text-xs font-extrabold text-[#f7ebd4] tabular-nums">
            {player.hand.length}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ScoutChip
            count={player.scoutChips}
            size="sm"
            label={
              isTwoPlayer
                ? `${player.scoutChips} Scout chips remaining (+1 pt each if unspent)`
                : `${player.scoutChips} Scout chips earned`
            }
          />
          {!isTwoPlayer && (
            <ScoutAndShowBadge available={!player.usedScoutAndShow} compact />
          )}
        </div>
      </div>
    </motion.div>
  );
};
