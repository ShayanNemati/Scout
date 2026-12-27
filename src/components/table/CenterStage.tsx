import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownLeft, ArrowDownRight, Layers, Sparkles } from 'lucide-react';
import { formatComboLabel } from '../../game/rules';
import {
  getActiveValue,
  type ActivePlay,
  type GameState,
  type ScoutSide,
} from '../../game/types';
import { CardBack } from '../cards/CardBack';
import { ScoutCard } from '../cards/ScoutCard';
import { ScoutChip } from './ChipToken';

interface CenterStageProps {
  state: GameState;
  scoutMode: 'none' | 'scout' | 'scout_and_show';
  selectedScoutSide: ScoutSide | null;
  onSelectScoutSide: (side: ScoutSide) => void;
  highContrastBadges: boolean;
  lastBanner?: string | null;
}

export const CenterStage: React.FC<CenterStageProps> = ({
  state,
  scoutMode,
  selectedScoutSide,
  onSelectScoutSide,
  highContrastBadges,
  lastBanner,
}) => {
  const activePlay: ActivePlay | null = state.activePlay;
  const owner = activePlay
    ? state.players.find((p) => p.id === activePlay.ownerId)
    : null;
  const isScouting = scoutMode !== 'none' && activePlay !== null;
  const singleCard = activePlay?.cards.length === 1;

  return (
    <div className="relative flex-1 flex flex-col items-center justify-center px-3 py-1 sm:py-1.5 min-h-[152px] sm:min-h-[172px]">
      {/* Recessed cream-linen tabletop playmat */}
      <div className="relative w-full max-w-[680px] rounded-[24px] sm:rounded-[30px] table-inlay px-4 sm:px-7 py-2.5 sm:py-3.5 flex flex-col items-center justify-center min-h-[144px] sm:min-h-[164px]">
        {/* Decorative vintage double-corner gold hairlines */}
        <div className="pointer-events-none absolute inset-2 rounded-[20px] sm:rounded-[24px] border border-[#dfb55e]/16" />

        {/* Subtle header strip inside table inlay */}
        <div className="w-full flex items-center justify-between gap-2 mb-2 relative z-10">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#dbc5a2]/90">
            {owner ? (
              <>
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#fff2d6]/60"
                  style={{ backgroundColor: owner.color }}
                />
                <span>
                  Played by <strong className="text-[#fbf0da]">{owner.name}</strong>
                </span>
              </>
            ) : (
              <span className="text-[#d4ba92]/80 italic">Open stage — lead any show</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {state.isTwoPlayer && (
              <div className="flex items-center gap-1.5 text-[11px] text-[#e3cb9f]">
                <span className="hidden sm:inline uppercase tracking-wider text-[10px] opacity-75">
                  Spent Chips
                </span>
                <ScoutChip count={state.centerScoutChips} size="sm" />
              </div>
            )}
            {state.isTwoPlayer && state.reservedDeck.length > 0 && (
              <div
                className="flex items-center gap-1.5 text-[11px] text-[#e3cb9f]"
                title="Reserved cards for Round 2"
              >
                <CardBack size="xs" className="w-[18px] h-[27px] rounded-[3px] p-[1px]" />
                <span className="tabular-nums font-bold">{state.reservedDeck.length}</span>
              </div>
            )}
          </div>
        </div>

        {/* Center cards area */}
        <div className="relative z-10 flex items-center justify-center min-h-[108px] sm:min-h-[124px] w-full">
          <AnimatePresence mode="popLayout">
            {!activePlay ? (
              <motion.div
                key="empty-stage"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className="flex flex-col items-center justify-center text-center py-3 px-5 rounded-2xl border border-dashed border-[#dfb55e]/32 bg-[#23150c]/40"
              >
                <Layers className="w-7 h-7 text-[#dfb55e]/55 mb-1.5" />
                <p className="font-display text-base sm:text-lg text-[#f1dfb8] tracking-wide">
                  Center Stage Clear
                </p>
                <p className="text-xs text-[#cbb08a] mt-0.5">
                  Select any single card, matching set, or consecutive run to open.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`play-${activePlay.ownerId}-${activePlay.cards.map((c) => c.id).join('-')}`}
                initial={{ opacity: 0, y: 26, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -22, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="flex flex-col items-center"
              >
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 flex-wrap">
                  {activePlay.cards.map((card, idx) => {
                    const isLeftEdge = idx === 0;
                    const isRightEdge = idx === activePlay.cards.length - 1;
                    const isSelectableEdge = isScouting && (isLeftEdge || isRightEdge);
                    const side: ScoutSide = isLeftEdge ? 'left' : 'right';
                    const isSelectedEdge =
                      isScouting &&
                      ((singleCard && selectedScoutSide !== null) ||
                        selectedScoutSide === side);

                    return (
                      <motion.div
                        key={card.id}
                        layout
                        initial={{ opacity: 0, scale: 0.85, y: 12 }}
                        animate={{
                          opacity: isScouting && !isSelectableEdge ? 0.55 : 1,
                          scale: isSelectedEdge ? 1.07 : 1,
                          y: isSelectedEdge ? -8 : 0,
                        }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        className="relative flex flex-col items-center"
                      >
                        {isSelectableEdge && (
                          <button
                            type="button"
                            onClick={() => onSelectScoutSide(side)}
                            className={[
                              'mb-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer',
                              isSelectedEdge
                                ? 'bg-[#e6be64] text-[#23150b] shadow-md'
                                : 'bg-[#4f3321] text-[#f5dfaf] border border-[#dfb55e]/55 hover:bg-[#6a452b]',
                            ].join(' ')}
                          >
                            {isLeftEdge ? (
                              <>
                                <ArrowDownLeft className="w-3 h-3" />
                                {singleCard ? 'Take' : 'Left'}
                              </>
                            ) : (
                              <>
                                Right
                                <ArrowDownRight className="w-3 h-3" />
                              </>
                            )}
                          </button>
                        )}
                        <ScoutCard
                          card={card}
                          size={activePlay.cards.length >= 6 ? 'sm' : 'md'}
                          selected={isSelectedEdge}
                          highlighted={isSelectableEdge && !isSelectedEdge}
                          dimmed={isScouting && !isSelectableEdge}
                          interactive={isSelectableEdge}
                          highContrast={highContrastBadges}
                          onClick={
                            isSelectableEdge ? () => onSelectScoutSide(side) : undefined
                          }
                        />
                        {isSelectableEdge && (
                          <span className="mt-1 text-[10px] text-[#e5cba1]/80 font-semibold tabular-nums">
                            {getActiveValue(card)} / {card.flipped ? card.values[0] : card.values[1]}
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
                </div>

                {/* Combo strength label pill */}
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24160e]/90 border border-[#dfb55e]/35 text-[11px] font-bold text-[#f4e2bc] shadow-sm">
                  <span className="uppercase tracking-wider text-[#dfb55e]">
                    {activePlay.combo.type}
                  </span>
                  <span className="opacity-40">•</span>
                  <span className="tabular-nums">{formatComboLabel(activePlay.combo)}</span>
                  <span className="opacity-40">•</span>
                  <span className="text-[#cfb389] tabular-nums">
                    {activePlay.cards.length} card{activePlay.cards.length === 1 ? '' : 's'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Transient subtle event toast inside playmat */}
        <AnimatePresence>
          {lastBanner && (
            <motion.div
              key={lastBanner}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1e120a]/85 border border-[#c8973a]/30 text-[11px] text-[#ebd7b4] font-medium"
            >
              <Sparkles className="w-3 h-3 text-[#dfb55e]" />
              <span>{lastBanner}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
