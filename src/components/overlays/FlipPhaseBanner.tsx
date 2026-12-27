import React from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCw } from 'lucide-react';

interface FlipPhaseBannerProps {
  playerName: string;
  previewFlipped: boolean;
  onToggleFlip: () => void;
  onConfirm: () => void;
}

/**
 * Start-of-round hand orientation choice.
 * Allows players to physically preview flipping their entire hand 180° before locking order.
 */
export const FlipPhaseBanner: React.FC<FlipPhaseBannerProps> = ({
  playerName,
  previewFlipped,
  onToggleFlip,
  onConfirm,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full px-3 sm:px-6"
    >
      <div className="max-w-2xl mx-auto rounded-2xl walnut-panel px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-center sm:text-left">
          <div className="text-[11px] uppercase tracking-wider font-bold text-[#dfb55e]">
            Round Start — Orientation Locked After Confirm
          </div>
          <p className="text-sm text-[#f7ecd7] mt-0.5">
            <strong>{playerName}</strong>, keep your hand as dealt or flip the{' '}
            <span className="text-[#f0cf80] font-semibold">entire hand 180°</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleFlip}
            className={[
              'inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer',
              previewFlipped
                ? 'bg-[#5c3922] border-[#dfb55e] text-[#fff3d6]'
                : 'bg-[#362216] border-[#a57846]/50 text-[#f3dfb8] hover:bg-[#4b301f]',
            ].join(' ')}
          >
            <RotateCw className="w-4 h-4" />
            {previewFlipped ? 'Flipped (Undo)' : 'Flip Hand 180°'}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="gold-button inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Lock &amp; Start
          </button>
        </div>
      </div>
    </motion.div>
  );
};
