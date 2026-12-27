import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import {
  type CardInstance,
  type ScoutSide,
} from '../../game/types';
import { ScoutCard, type CardSize } from '../cards/ScoutCard';

interface PlayerHandProps {
  hand: CardInstance[];
  selectedIndices: number[];
  selectionValid: boolean;
  selectionActive: boolean;
  hintIndices?: number[];
  scoutPreviewCard: CardInstance | null;
  scoutFlipped: boolean;
  scoutMode: 'none' | 'scout' | 'scout_and_show';
  scoutSide: ScoutSide | null;
  validInsertIndices: number[] | null;
  highContrastBadges: boolean;
  disabled?: boolean;
  showAltProminent?: boolean;
  onSelectRange: (indices: number[]) => void;
  onToggleCard: (index: number) => void;
  onInsertAt: (insertIndex: number) => void;
}

/**
 * Interactive player hand displayed prominently at the bottom of the wooden table.
 * - Click cards to select adjacent combinations
 * - Optional drag across cards to sweep-select a contiguous range
 * - In Scout / Scout & Show mode, displays clear insertion slots between every card
 */
export const PlayerHand: React.FC<PlayerHandProps> = ({
  hand,
  selectedIndices,
  selectionValid,
  selectionActive,
  hintIndices = [],
  scoutPreviewCard,
  scoutFlipped,
  scoutMode,
  validInsertIndices,
  highContrastBadges,
  disabled = false,
  showAltProminent = false,
  onSelectRange,
  onToggleCard,
  onInsertAt,
}) => {
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const draggedRef = useRef(false);
  const isInserting = scoutMode !== 'none' && scoutPreviewCard !== null;

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Adaptive card sizing so full 9-12 card hands fit with zero horizontal scroll
  // on both 1280px+ desktops and 150%-DPI (~850-960px CSS) laptop viewports.
  const cardSize: CardSize =
    hand.length >= 13 || (hand.length >= 10 && viewportWidth < 960)
      ? 'sm'
      : 'md';

  const handlePointerDown = (index: number) => {
    if (disabled || isInserting) return;
    setDragStart(index);
    draggedRef.current = false;
  };

  const handlePointerEnter = (index: number) => {
    if (disabled || isInserting || dragStart === null) return;
    if (index !== dragStart) {
      draggedRef.current = true;
      const lo = Math.min(dragStart, index);
      const hi = Math.max(dragStart, index);
      const range: number[] = [];
      for (let i = lo; i <= hi; i++) range.push(i);
      onSelectRange(range);
    }
  };

  const handlePointerUp = () => {
    setDragStart(null);
  };

  const handleCardClick = (index: number) => {
    if (disabled || isInserting) return;
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    onToggleCard(index);
  };

  const previewCardInstance: CardInstance | null = scoutPreviewCard
    ? { ...scoutPreviewCard, flipped: scoutFlipped }
    : null;

  return (
    <div
      className="relative w-full px-2 sm:px-4 pb-0.5 pt-0.5 select-none"
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className="scout-scroll overflow-x-auto pb-1 pt-4">
        <div className="flex items-end justify-center min-w-max mx-auto px-2">
          {hand.length === 0 ? (
            <div className="py-8 px-6 rounded-2xl border border-dashed border-[#dfb55e]/30 text-[#dec7a2] text-sm font-medium">
              No cards left in hand!
            </div>
          ) : (
            <div className="flex items-end gap-0.5 sm:gap-1">
              {/* Leading insertion slot (slot 0) */}
              {isInserting && (
                <InsertSlotButton
                  slotIndex={0}
                  enabled={
                    validInsertIndices === null || validInsertIndices.includes(0)
                  }
                  previewCard={previewCardInstance}
                  onClick={() => onInsertAt(0)}
                  highContrast={highContrastBadges}
                />
              )}

              {hand.map((card, index) => {
                const isSelected = selectedIndices.includes(index);
                const isHint = !isSelected && hintIndices.includes(index);
                const showInvalidRing = isSelected && selectionActive && !selectionValid;

                return (
                  <React.Fragment key={card.id}>
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 24, scale: 0.9 }}
                      animate={{
                        opacity: 1,
                        y: isSelected ? -20 : isHint ? -8 : 0,
                        scale: isSelected ? 1.05 : 1,
                      }}
                      whileHover={
                        !disabled && !isInserting && !isSelected
                          ? { y: -10, scale: 1.025 }
                          : undefined
                      }
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="relative shrink-0"
                      style={{ zIndex: isSelected ? 20 : index + 1 }}
                      onPointerDown={() => handlePointerDown(index)}
                      onPointerEnter={() => handlePointerEnter(index)}
                    >
                      {isHint && (
                        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-[#e5be6a]/95 text-[#23150b] text-[8px] font-extrabold uppercase tracking-wider shadow pointer-events-none">
                          Hint
                        </div>
                      )}
                      <ScoutCard
                        card={card}
                        size={cardSize}
                        selected={isSelected && (!selectionActive || selectionValid)}
                        invalid={showInvalidRing}
                        highlighted={isHint}
                        showAltProminent={showAltProminent}
                        highContrast={highContrastBadges}
                        interactive={!disabled && !isInserting}
                        onClick={() => handleCardClick(index)}
                      />
                    </motion.div>

                    {/* Insertion slot after card `index` */}
                    {isInserting && (
                      <InsertSlotButton
                        slotIndex={index + 1}
                        enabled={
                          validInsertIndices === null ||
                          validInsertIndices.includes(index + 1)
                        }
                        previewCard={previewCardInstance}
                        onClick={() => onInsertAt(index + 1)}
                        highContrast={highContrastBadges}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface InsertSlotButtonProps {
  slotIndex: number;
  enabled: boolean;
  previewCard: CardInstance | null;
  onClick: () => void;
  highContrast: boolean;
}

const InsertSlotButton: React.FC<InsertSlotButtonProps> = ({
  slotIndex,
  enabled,
  previewCard,
  onClick,
  highContrast,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={`Insert scouted card at position ${slotIndex + 1}`}
      animate={{
        width: enabled && hovered ? 64 : enabled ? 28 : 14,
      }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={[
        'relative h-[108px] sm:h-[120px] rounded-xl flex items-center justify-center shrink-0 transition-colors overflow-visible',
        enabled
          ? 'cursor-pointer bg-[#dfb55e]/14 border-2 border-dashed border-[#dfb55e]/75 hover:bg-[#dfb55e]/28'
          : 'cursor-not-allowed bg-[#1b110b]/25 border border-dashed border-[#7c6045]/25 opacity-35',
      ].join(' ')}
    >
      {enabled && hovered && previewCard ? (
        <div className="scale-[0.76] opacity-90 pointer-events-none">
          <ScoutCard card={previewCard} size="md" highlighted highContrast={highContrast} />
        </div>
      ) : enabled ? (
        <Plus className="w-4 h-4 text-[#f0cf80]" />
      ) : null}
    </motion.button>
  );
};
