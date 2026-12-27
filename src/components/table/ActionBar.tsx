import React from 'react';
import {
  ArrowLeftRight,
  Check,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { SCOUT_VALUE_THEMES } from '../cards/CircusIcon';
import { type CardInstance, type ScoutSide } from '../../game/types';

interface ActionBarProps {
  phase: 'turn' | 'scout_and_show_play';
  isTwoPlayer: boolean;
  scoutMode: 'none' | 'scout' | 'scout_and_show';
  scoutSide: ScoutSide | null;
  scoutPreviewCard: CardInstance | null;
  scoutFlipped: boolean;
  selectedCount: number;
  selectionValid: boolean;
  selectionReason: string;
  canScout: boolean;
  canScoutAndShow: boolean;
  playerScoutChips: number;
  showHints: boolean;
  hintText: string | null;
  onShow: () => void;
  onClearSelection: () => void;
  onEnterScout: () => void;
  onEnterScoutAndShow: () => void;
  onCancelScout: () => void;
  onToggleScoutFlip: () => void;
  onRequestHint: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  phase,
  isTwoPlayer,
  scoutMode,
  scoutSide,
  scoutPreviewCard,
  scoutFlipped,
  selectedCount,
  selectionValid,
  selectionReason,
  canScout,
  canScoutAndShow,
  playerScoutChips,
  showHints,
  hintText,
  onShow,
  onClearSelection,
  onEnterScout,
  onEnterScoutAndShow,
  onCancelScout,
  onToggleScoutFlip,
  onRequestHint,
}) => {
  const isScoutStep = scoutMode !== 'none';
  const activeScoutVal = scoutPreviewCard
    ? scoutFlipped
      ? scoutPreviewCard.values[1]
      : scoutPreviewCard.values[0]
    : null;
  const altScoutVal = scoutPreviewCard
    ? scoutFlipped
      ? scoutPreviewCard.values[0]
      : scoutPreviewCard.values[1]
    : null;

  return (
    <div className="w-full px-3 sm:px-6">
      <div className="max-w-3xl mx-auto rounded-2xl walnut-panel px-3 sm:px-4 py-2 flex flex-col gap-1.5">
        {/* Contextual status line */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {phase === 'scout_and_show_play' ? (
              <span className="inline-flex items-center gap-1.5 text-[#f5d07a] font-bold">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                Scout &amp; Show Step 2: Select adjacent cards to Show now!
              </span>
            ) : isScoutStep ? (
              <span className="text-[#f3dfb6] font-medium truncate">
                {scoutMode === 'scout_and_show' ? 'Scout & Show Step 1: ' : 'Scouting: '}
                {scoutSide
                  ? `Tap a + slot in your hand to insert ${activeScoutVal} (or flip to ${altScoutVal}).`
                  : 'Click the Left or Right card on the center table.'}
              </span>
            ) : (
              <span
                className={[
                  'font-medium truncate',
                  selectedCount > 0
                    ? selectionValid
                      ? 'text-[#a5e09b]'
                      : 'text-[#f29688]'
                    : 'text-[#dbc39e]',
                ].join(' ')}
              >
                {selectionReason}
              </span>
            )}
          </div>

          {showHints && !isScoutStep && hintText && (
            <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-[#e5be6a] shrink-0">
              <Lightbulb className="w-3 h-3" />
              {hintText}
            </span>
          )}
        </div>

        {/* Main action buttons */}
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
          {isScoutStep ? (
            <>
              <div className="flex items-center gap-2.5 flex-wrap">
                {scoutPreviewCard && activeScoutVal !== null && (
                  <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#20130b]/90 border border-[#dfb55e]/45">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold tabular-nums shadow-sm"
                      style={{
                        backgroundColor: SCOUT_VALUE_THEMES[activeScoutVal]?.bg ?? '#dfb55e',
                        color: SCOUT_VALUE_THEMES[activeScoutVal]?.ink ?? '#fff',
                      }}
                    >
                      {activeScoutVal}
                    </span>
                    <span className="text-[11px] font-semibold text-[#ecd6b0]">
                      Inserting <strong className="text-[#fff2d4]">{activeScoutVal}</strong>
                    </span>
                  </div>
                )}
                {scoutPreviewCard && (
                  <button
                    type="button"
                    onClick={onToggleScoutFlip}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#4f3320] hover:bg-[#66432b] text-[#f9ebd1] text-xs font-bold border border-[#dfb55e]/45 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Flip Card ({activeScoutVal} ⇄ {altScoutVal})
                  </button>
                )}
                {scoutPreviewCard && (
                  <span className="text-[11px] text-[#cfb58e] hidden sm:inline">
                    Other side:{' '}
                    <strong className="text-[#f5dfa4]">{altScoutVal}</strong>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onCancelScout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#342116] hover:bg-[#492e1f] text-[#e6d0ad] text-xs font-bold border border-[#8e6740]/40 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {/* Primary Show action */}
                <button
                  type="button"
                  disabled={!selectionValid}
                  onClick={onShow}
                  className="gold-button inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Show{selectedCount > 0 ? ` (${selectedCount})` : ''}
                </button>

                {selectedCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearSelection}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#362216] hover:bg-[#4a3020] text-[#e3caa5] text-xs font-semibold border border-[#8d653d]/35 transition-colors cursor-pointer"
                    title="Clear card selection"
                  >
                    <X className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}

                {phase === 'turn' && (
                  <>
                    <button
                      type="button"
                      disabled={!canScout}
                      onClick={onEnterScout}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2c4452] hover:bg-[#375567] text-[#f7f0e1] text-xs sm:text-sm font-bold border border-[#8cb4c8]/35 shadow-sm transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      title={
                        isTwoPlayer
                          ? `Spend 1 of your ${playerScoutChips} Scout chips to take an edge card`
                          : 'Take a card from either end of the active play (+1 chip to owner)'
                      }
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      Scout{isTwoPlayer ? ` (${playerScoutChips} left)` : ''}
                    </button>

                    {!isTwoPlayer && (
                      <button
                        type="button"
                        disabled={!canScoutAndShow}
                        onClick={onEnterScoutAndShow}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#b84334] to-[#87291d] hover:from-[#cb4d3d] hover:to-[#993023] text-[#fdf4e7] text-xs sm:text-sm font-bold border border-[#f0c874]/55 shadow-sm transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        title="Once per round: Scout a card AND immediately Show a beating combo"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Scout &amp; Show
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Right helper buttons */}
              <div className="flex items-center gap-2">
                {showHints && (
                  <button
                    type="button"
                    onClick={onRequestHint}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#3a2618] hover:bg-[#4e3422] text-[#e8c675] text-xs font-semibold border border-[#dfb55e]/35 transition-colors cursor-pointer"
                    title="Highlight a strong legal move"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    Hint
                  </button>
                )}
                {selectionValid && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-[#a5e09b]">
                    <Check className="w-3.5 h-3.5" />
                    Ready
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Mobile hint banner */}
        {showHints && !isScoutStep && hintText && (
          <div className="md:hidden flex items-center gap-1.5 text-[11px] text-[#e5be6a] pt-1 border-t border-[#dfb55e]/15">
            <Lightbulb className="w-3 h-3 shrink-0" />
            <span>{hintText}</span>
          </div>
        )}
      </div>
    </div>
  );
};
