import React from 'react';
import { motion } from 'framer-motion';
import { Eye, ShieldCheck } from 'lucide-react';
import type { PlayerState } from '../../game/types';
import { renderAvatarIcon } from '../table/OpponentSeat';

interface HandoffScreenProps {
  player: PlayerState;
  reason: 'flip' | 'turn';
  roundNumber: number;
  totalRounds: number;
  onReady: () => void;
}

/**
 * Privacy-friendly pass-and-play transition overlay for Local Multiplayer.
 * Fully shields hands until the next player taps "Reveal My Hand".
 */
export const HandoffScreen: React.FC<HandoffScreenProps> = ({
  player,
  reason,
  roundNumber,
  totalRounds,
  onReady,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 wood-surface"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(223,181,94,0.16), rgba(14,8,4,0.75) 75%)',
        }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="relative z-10 w-full max-w-md rounded-3xl walnut-panel p-7 sm:p-9 text-center"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#24160e] border border-[#dfb55e]/30 text-[11px] font-bold uppercase tracking-wider text-[#dec291] mb-5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#dfb55e]" />
          Pass Device • Round {roundNumber} of {totalRounds}
        </div>

        <div
          className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-[#fdf8f1] border-2 border-[#f4e0b8]/70 shadow-lg mb-4"
          style={{ backgroundColor: player.color }}
        >
          {renderAvatarIcon(player.avatarIcon, 'w-7 h-7')}
        </div>

        <p className="text-xs uppercase tracking-[0.2em] text-[#cfa976] font-semibold">
          {reason === 'flip' ? 'Orientation Choice' : 'Next Turn'}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl text-[#fdf3e1] mt-1">
          {player.name}
        </h2>
        <p className="text-sm text-[#d9c19c] mt-3 leading-relaxed">
          {reason === 'flip'
            ? 'Make sure only you can see the screen, then inspect your cards and choose whether to flip your hand upside down.'
            : 'Hand the device to this player. Cards stay hidden until you tap below.'}
        </p>

        <button
          type="button"
          onClick={onReady}
          className="gold-button mt-7 w-full py-3.5 px-6 rounded-2xl text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.01]"
        >
          <Eye className="w-5 h-5" />
          I&apos;m Ready — Show My Hand
        </button>
      </motion.div>
    </motion.div>
  );
};
