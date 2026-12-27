import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Crown,
  History,
  Layers,
  Menu,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { chooseAIFlipOrientation, chooseAIMove, getHintForCurrentPlayer } from '../../game/ai';
import {
  acknowledgeHandoff,
  advanceFromRoundEnd,
  applyScout,
  applyShow,
  confirmHandOrientation,
  getAvailableActionsSummary,
} from '../../game/engine';
import {
  getAvailableScoutSides,
  getValidInsertIndicesForScoutAndShow,
  validateSelection,
} from '../../game/rules';
import {
  flipEntireHand,
  type GameSettings,
  type GameState,
  type ScoutSide,
} from '../../game/types';
import { ActionBar } from '../table/ActionBar';
import { CenterStage } from '../table/CenterStage';
import { ScoutAndShowBadge, ScoutChip } from '../table/ChipToken';
import { OpponentSeat, renderAvatarIcon } from '../table/OpponentSeat';
import { PlayerHand } from '../table/PlayerHand';
import { WoodTable } from '../table/WoodTable';
import { FinalResults } from '../overlays/FinalResults';
import { FlipPhaseBanner } from '../overlays/FlipPhaseBanner';
import { HandoffScreen } from '../overlays/HandoffScreen';
import { PauseMenu } from '../overlays/PauseMenu';
import { RoundSummary } from '../overlays/RoundSummary';

interface GameScreenProps {
  state: GameState;
  settings: GameSettings;
  onStateChange: (next: GameState) => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
  onReturnToMenu: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  state,
  settings,
  onStateChange,
  onUpdateSettings,
  onOpenRules,
  onOpenSettings,
  onRestart,
  onReturnToMenu,
}) => {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [scoutMode, setScoutMode] = useState<'none' | 'scout' | 'scout_and_show'>('none');
  const [scoutSide, setScoutSide] = useState<ScoutSide | null>(null);
  const [scoutFlipped, setScoutFlipped] = useState<boolean>(false);
  const [previewFlipped, setPreviewFlipped] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);
  const [showLog, setShowLog] = useState<boolean>(false);
  const [hintState, setHintState] = useState<{ label: string; indices: number[] } | null>(null);
  const [aiThinking, setAiThinking] = useState<boolean>(false);

  const currentPlayer = state.players[state.currentPlayerIndex];
  const isCurrentHuman = !currentPlayer.isAI;

  // Determine which seat is rendered at the bottom of the screen.
  // In AI mode, the human seat (player 0) is ALWAYS at the bottom even during AI turns!
  const bottomPlayerIndex = useMemo(() => {
    if (state.config.mode === 'ai') {
      const humanIdx = state.players.findIndex((p) => !p.isAI);
      return humanIdx >= 0 ? humanIdx : 0;
    }
    return state.currentPlayerIndex;
  }, [state.config.mode, state.players, state.currentPlayerIndex]);

  const bottomPlayer = state.players[bottomPlayerIndex];
  const opponents = useMemo(() => {
    const ordered = [];
    for (let offset = 1; offset < state.players.length; offset++) {
      ordered.push(state.players[(bottomPlayerIndex + offset) % state.players.length]);
    }
    return ordered;
  }, [state.players, bottomPlayerIndex]);

  const leaderScore = useMemo(
    () => Math.max(...state.players.map((p) => p.totalScore)),
    [state.players]
  );

  // Reset ephemeral UI selection on turn / phase / handoff change
  useEffect(() => {
    setSelectedIndices([]);
    setScoutMode('none');
    setScoutSide(null);
    setScoutFlipped(false);
    setPreviewFlipped(false);
    setHintState(null);
  }, [state.currentPlayerIndex, state.phase, state.roundNumber, state.isScoutAndShowInProgress]);

  // Subtle keyboard shortcuts (Escape cancels Scout / toggles Pause, Enter submits valid Show)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.phase === 'round_end' || state.phase === 'game_end' || state.pendingHandoff) {
        return;
      }
      if (e.key === 'Escape') {
        if (scoutMode !== 'none') {
          setScoutMode('none');
          setScoutSide(null);
        } else if (selectedIndices.length > 0) {
          setSelectedIndices([]);
        } else {
          setPaused((v) => !v);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.phase, state.pendingHandoff, scoutMode, selectedIndices.length]);

  // Automate AI orientation decisions and AI turns with natural delays
  useEffect(() => {
    if (paused || state.pendingHandoff) return;
    if (state.phase === 'round_end' || state.phase === 'game_end') return;
    if (!currentPlayer.isAI) {
      setAiThinking(false);
      return;
    }

    const baseDelay = settings.animationSpeed === 'fast' ? 320 : 880;
    const isFlip = state.phase === 'flip_decision';
    setAiThinking(!isFlip);

    const timer = window.setTimeout(() => {
      if (state.phase === 'flip_decision') {
        const shouldFlip = chooseAIFlipOrientation(
          currentPlayer.hand,
          currentPlayer.difficulty
        );
        const next = confirmHandOrientation(state, currentPlayer.id, shouldFlip);
        onStateChange(next);
        return;
      }

      const decision = chooseAIMove(state, currentPlayer.difficulty);
      if (decision.type === 'show') {
        soundEngine.playShow(decision.move.combo.length);
        const next = applyShow(state, decision.move.startIndex, decision.move.endIndex);
        if (next.phase === 'round_end') soundEngine.playRoundEnd();
        onStateChange(next);
      } else if (decision.type === 'scout') {
        soundEngine.playScout();
        const next = applyScout(
          state,
          decision.move.side,
          decision.move.flipped,
          decision.move.insertIndex,
          false
        );
        if (next.phase === 'round_end') soundEngine.playRoundEnd();
        onStateChange(next);
      } else {
        // Two-step visual Scout & Show for AI
        soundEngine.playScoutAndShowTrigger();
        const mid = applyScout(
          state,
          decision.scout.side,
          decision.scout.flipped,
          decision.scout.insertIndex,
          true
        );
        onStateChange(mid);
      }
    }, isFlip ? 220 : baseDelay);

    return () => window.clearTimeout(timer);
  }, [
    state,
    currentPlayer,
    paused,
    settings.animationSpeed,
    onStateChange,
  ]);

  // Displayed hand at the bottom (with live flip preview during flip_decision!)
  const displayedHand = useMemo(() => {
    if (
      state.phase === 'flip_decision' &&
      isCurrentHuman &&
      previewFlipped &&
      bottomPlayer.id === currentPlayer.id
    ) {
      return flipEntireHand(bottomPlayer.hand);
    }
    return bottomPlayer.hand;
  }, [state.phase, isCurrentHuman, previewFlipped, bottomPlayer, currentPlayer.id]);

  // Legal action availability
  const actionsSummary = useMemo(() => getAvailableActionsSummary(state), [state]);

  const selectionValidation = useMemo(
    () => validateSelection(displayedHand, selectedIndices, state.activePlay),
    [displayedHand, selectedIndices, state.activePlay]
  );

  // Scout preview card
  const scoutPreviewCard = useMemo(() => {
    if (!state.activePlay || !scoutSide) return null;
    return scoutSide === 'left'
      ? state.activePlay.cards[0]
      : state.activePlay.cards[state.activePlay.cards.length - 1];
  }, [state.activePlay, scoutSide]);

  // Valid insertion slots for Scout / Scout & Show
  const validInsertIndices = useMemo(() => {
    if (scoutMode !== 'scout_and_show' || !state.activePlay || !scoutSide) {
      return null;
    }
    return getValidInsertIndicesForScoutAndShow(
      currentPlayer.hand,
      state.activePlay,
      scoutSide,
      scoutFlipped
    );
  }, [scoutMode, state.activePlay, scoutSide, scoutFlipped, currentPlayer.hand]);

  const handleToggleCard = (index: number) => {
    if (!isCurrentHuman || (state.phase !== 'turn' && state.phase !== 'scout_and_show_play')) {
      return;
    }
    soundEngine.unlock();
    setHintState(null);
    setSelectedIndices((prev) => {
      if (prev.includes(index)) {
        soundEngine.playDeselect();
        // Keep selection clean if removing interior card
        return prev.filter((i) => i !== index);
      }
      soundEngine.playSelect();
      return [...prev, index].sort((a, b) => a - b);
    });
  };

  const handleSelectRange = (indices: number[]) => {
    if (!isCurrentHuman || (state.phase !== 'turn' && state.phase !== 'scout_and_show_play')) {
      return;
    }
    soundEngine.unlock();
    setHintState(null);
    setSelectedIndices(indices);
    soundEngine.playSelect();
  };

  const handleShow = () => {
    if (!selectionValidation.valid || selectedIndices.length === 0) {
      soundEngine.playInvalid();
      return;
    }
    const sorted = [...selectedIndices].sort((a, b) => a - b);
    soundEngine.playShow(sorted.length);
    const next = applyShow(state, sorted[0], sorted[sorted.length - 1]);
    if (next.phase === 'round_end') {
      soundEngine.playRoundEnd();
    } else if (state.config.mode === 'local') {
      soundEngine.playTurnChange();
    }
    onStateChange(next);
  };

  const handleEnterScout = () => {
    if (!actionsSummary.canScout || !state.activePlay) return;
    soundEngine.unlock();
    soundEngine.playSelect();
    setSelectedIndices([]);
    setHintState(null);
    const sides = getAvailableScoutSides(state.activePlay);
    setScoutMode('scout');
    setScoutSide(sides.length === 1 ? 'left' : null);
    setScoutFlipped(
      sides.length === 1 ? state.activePlay.cards[0].flipped : false
    );
  };

  const pickValidScoutOrientation = (side: ScoutSide): boolean => {
    if (!state.activePlay) return false;
    const card =
      side === 'left'
        ? state.activePlay.cards[0]
        : state.activePlay.cards[state.activePlay.cards.length - 1];
    if (scoutMode === 'scout_and_show') {
      const defValid = getValidInsertIndicesForScoutAndShow(
        currentPlayer.hand,
        state.activePlay,
        side,
        card.flipped
      );
      if (defValid.length > 0) return card.flipped;
      const altValid = getValidInsertIndicesForScoutAndShow(
        currentPlayer.hand,
        state.activePlay,
        side,
        !card.flipped
      );
      if (altValid.length > 0) return !card.flipped;
    }
    return card.flipped;
  };

  const handleEnterScoutAndShow = () => {
    if (!actionsSummary.canUseScoutAndShow || !state.activePlay) return;
    soundEngine.unlock();
    soundEngine.playScoutAndShowTrigger();
    setSelectedIndices([]);
    setHintState(null);
    const sides = getAvailableScoutSides(state.activePlay);
    setScoutMode('scout_and_show');
    if (sides.length === 1) {
      const card = state.activePlay.cards[0];
      const defValid = getValidInsertIndicesForScoutAndShow(
        currentPlayer.hand,
        state.activePlay,
        'left',
        card.flipped
      );
      setScoutSide('left');
      setScoutFlipped(defValid.length > 0 ? card.flipped : !card.flipped);
    } else {
      // Check if only one side is valid for Scout & Show
      const leftValid =
        getValidInsertIndicesForScoutAndShow(
          currentPlayer.hand,
          state.activePlay,
          'left',
          state.activePlay.cards[0].flipped
        ).length > 0 ||
        getValidInsertIndicesForScoutAndShow(
          currentPlayer.hand,
          state.activePlay,
          'left',
          !state.activePlay.cards[0].flipped
        ).length > 0;
      const rightValid =
        getValidInsertIndicesForScoutAndShow(
          currentPlayer.hand,
          state.activePlay,
          'right',
          state.activePlay.cards[state.activePlay.cards.length - 1].flipped
        ).length > 0 ||
        getValidInsertIndicesForScoutAndShow(
          currentPlayer.hand,
          state.activePlay,
          'right',
          !state.activePlay.cards[state.activePlay.cards.length - 1].flipped
        ).length > 0;

      if (leftValid && !rightValid) {
        setScoutSide('left');
        const c = state.activePlay.cards[0];
        const dv = getValidInsertIndicesForScoutAndShow(
          currentPlayer.hand,
          state.activePlay,
          'left',
          c.flipped
        );
        setScoutFlipped(dv.length > 0 ? c.flipped : !c.flipped);
      } else if (!leftValid && rightValid) {
        setScoutSide('right');
        const c = state.activePlay.cards[state.activePlay.cards.length - 1];
        const dv = getValidInsertIndicesForScoutAndShow(
          currentPlayer.hand,
          state.activePlay,
          'right',
          c.flipped
        );
        setScoutFlipped(dv.length > 0 ? c.flipped : !c.flipped);
      } else {
        setScoutSide(null);
        setScoutFlipped(false);
      }
    }
  };

  const handleSelectScoutSide = (side: ScoutSide) => {
    if (!state.activePlay) return;
    soundEngine.playSelect();
    setScoutSide(side);
    setScoutFlipped(pickValidScoutOrientation(side));
  };

  const handleInsertAt = (insertIndex: number) => {
    if (!scoutSide || scoutMode === 'none') return;
    soundEngine.playScout();
    const next = applyScout(
      state,
      scoutSide,
      scoutFlipped,
      insertIndex,
      scoutMode === 'scout_and_show'
    );
    setScoutMode('none');
    setScoutSide(null);
    if (next.phase === 'round_end') {
      soundEngine.playRoundEnd();
    }
    onStateChange(next);
  };

  const handleRequestHint = () => {
    if (!isCurrentHuman) return;
    soundEngine.playSelect();
    const hint = getHintForCurrentPlayer(state);
    if (!hint) return;
    if (hint.decision.type === 'show') {
      const indices: number[] = [];
      for (let i = hint.decision.move.startIndex; i <= hint.decision.move.endIndex; i++) {
        indices.push(i);
      }
      setHintState({ label: hint.label, indices });
    } else {
      setHintState({ label: hint.label, indices: [] });
    }
  };

  const handleConfirmFlip = () => {
    soundEngine.playFlip();
    const next = confirmHandOrientation(state, currentPlayer.id, previewFlipped);
    if (next.phase === 'turn') {
      soundEngine.playTurnChange();
    }
    onStateChange(next);
  };

  const handleContinueFromRound = () => {
    soundEngine.playDeal(5);
    const next = advanceFromRoundEnd(state);
    if (next.phase === 'game_end') {
      soundEngine.playVictory();
    }
    onStateChange(next);
  };

  const latestActionText = state.actionLog[0]?.description ?? null;

  return (
    <WoodTable>
      {/* Top wooden rail HUD */}
      <header className="w-full px-3 sm:px-5 pt-2.5 pb-1.5 flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <div className="px-2.5 sm:px-3 py-1 rounded-xl bg-[#24160e]/88 border border-[#dfb55e]/32 text-xs font-extrabold text-[#f7e7c5] tabular-nums whitespace-nowrap shadow-sm">
            R{state.roundNumber}/{state.totalRounds}
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#24160e]/82 border border-[#a57846]/25 text-xs text-[#dbc39e] truncate">
            <span>Turn:</span>
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: currentPlayer.color }}
            />
            <strong className="text-[#fbf0da] truncate">{currentPlayer.name}</strong>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#24160e]/85 hover:bg-[#3a2517] border border-[#a57846]/30 text-xs font-bold text-[#ead4ae] transition-colors cursor-pointer"
            title="Play History"
          >
            <History className="w-3.5 h-3.5 text-[#dfb55e]" />
            <span className="hidden md:inline">Log</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
            className="w-8 h-8 rounded-xl bg-[#24160e]/85 hover:bg-[#3a2517] border border-[#a57846]/30 text-[#ead4ae] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Toggle sound"
          >
            {settings.sfxEnabled ? (
              <Volume2 className="w-4 h-4 text-[#dfb55e]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#a98b68]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setPaused(true)}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#24160e]/85 hover:bg-[#3a2517] border border-[#dfb55e]/35 text-xs font-bold text-[#f7e7c5] transition-colors cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </header>

      {/* Opponents arranged naturally around the top rim of the table */}
      <div className="w-full px-2 sm:px-5 pt-2">
        <div
          className={[
            'max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-3',
          ].join(' ')}
        >
          {opponents.map((opp) => (
            <OpponentSeat
              key={opp.id}
              player={opp}
              isActive={currentPlayer.id === opp.id && !state.pendingHandoff}
              isLeader={opp.totalScore === leaderScore && leaderScore > 0}
              isActivePlayOwner={state.activePlay?.ownerId === opp.id}
              isTwoPlayer={state.isTwoPlayer}
              compact={opponents.length >= 3}
              isThinking={aiThinking && currentPlayer.id === opp.id}
            />
          ))}
        </div>
      </div>

      {/* Center Stage (recessed wooden tabletop inlay + active cards) */}
      <CenterStage
        state={state}
        scoutMode={scoutMode}
        selectedScoutSide={scoutSide}
        onSelectScoutSide={handleSelectScoutSide}
        highContrastBadges={settings.highContrastBadges}
        lastBanner={latestActionText}
      />

      {/* Contextual controls (Flip phase banner OR Action bar) */}
      <div className="w-full z-20">
        {state.phase === 'flip_decision' && isCurrentHuman && !state.pendingHandoff ? (
          <FlipPhaseBanner
            playerName={currentPlayer.name}
            previewFlipped={previewFlipped}
            onToggleFlip={() => {
              soundEngine.playFlip();
              setPreviewFlipped((v) => !v);
            }}
            onConfirm={handleConfirmFlip}
          />
        ) : (state.phase === 'turn' || state.phase === 'scout_and_show_play') &&
          isCurrentHuman &&
          !state.pendingHandoff ? (
          <ActionBar
            phase={state.phase}
            isTwoPlayer={state.isTwoPlayer}
            scoutMode={scoutMode}
            scoutSide={scoutSide}
            scoutPreviewCard={scoutPreviewCard}
            scoutFlipped={scoutFlipped}
            selectedCount={selectedIndices.length}
            selectionValid={selectionValidation.valid}
            selectionReason={selectionValidation.reason}
            canScout={actionsSummary.canScout}
            canScoutAndShow={actionsSummary.canUseScoutAndShow}
            playerScoutChips={currentPlayer.scoutChips}
            showHints={settings.showHints}
            hintText={hintState?.label ?? null}
            onShow={handleShow}
            onClearSelection={() => setSelectedIndices([])}
            onEnterScout={handleEnterScout}
            onEnterScoutAndShow={handleEnterScoutAndShow}
            onCancelScout={() => {
              setScoutMode('none');
              setScoutSide(null);
            }}
            onToggleScoutFlip={() => {
              soundEngine.playFlip();
              setScoutFlipped((v) => !v);
            }}
            onRequestHint={handleRequestHint}
          />
        ) : (
          <div className="px-4 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full walnut-panel text-xs font-semibold text-[#ecd5ad]">
              <span
                className="w-2.5 h-2.5 rounded-full animate-pulse"
                style={{ backgroundColor: currentPlayer.color }}
              />
              {currentPlayer.isAI
                ? state.phase === 'flip_decision'
                  ? `${currentPlayer.name} is reviewing their hand…`
                  : `${currentPlayer.name} is considering a move…`
                : `Waiting for ${currentPlayer.name}`}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Active Player Hand & Stats Dock */}
      <div className="w-full mt-auto pt-0.5 pb-2">
        <PlayerHand
          hand={displayedHand}
          selectedIndices={selectedIndices}
          selectionValid={selectionValidation.valid}
          selectionActive={selectedIndices.length > 0}
          hintIndices={hintState?.indices ?? []}
          scoutPreviewCard={scoutPreviewCard}
          scoutFlipped={scoutFlipped}
          scoutMode={scoutMode}
          scoutSide={scoutSide}
          validInsertIndices={validInsertIndices}
          highContrastBadges={settings.highContrastBadges}
          disabled={!isCurrentHuman || state.phase === 'flip_decision'}
          showAltProminent={state.phase === 'flip_decision'}
          onSelectRange={handleSelectRange}
          onToggleCard={handleToggleCard}
          onInsertAt={handleInsertAt}
        />

        {/* Bottom player nameplate strip */}
        <div className="max-w-4xl mx-auto px-3 sm:px-6">
          <div
            className={[
              'rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 border transition-all',
              currentPlayer.id === bottomPlayer.id && !state.pendingHandoff
                ? 'bg-[#3d2516]/94 border-[#dfb55e]/80 shadow-[0_6px_22px_rgba(0,0,0,0.45),0_0_16px_rgba(223,181,94,0.16)]'
                : 'bg-[#24160e]/85 border-[#8c643c]/30',
            ].join(' ')}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white border border-[#f5e1b8]/70 relative shrink-0"
                style={{ backgroundColor: bottomPlayer.color }}
              >
                {renderAvatarIcon(bottomPlayer.avatarIcon, 'w-3.5 h-3.5')}
                {bottomPlayer.totalScore === leaderScore && leaderScore > 0 && (
                  <span className="absolute -top-1.5 -right-1 w-4 h-4 rounded-full bg-[#e6be64] text-[#2a1a0d] flex items-center justify-center shadow">
                    <Crown className="w-2.5 h-2.5 fill-current" />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#fcf3e2]">
                    {bottomPlayer.name}
                  </span>
                  <span className="text-xs font-extrabold text-[#e8c675] tabular-nums">
                    {bottomPlayer.totalScore} pts
                  </span>
                </div>
                <div className="text-[10px] text-[#cfb58e] font-medium">
                  Hand order locked • {bottomPlayer.hand.length} cards
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f4e2bc] tabular-nums"
                title="Captured cards (+1 pt each)"
              >
                <Layers className="w-3.5 h-3.5 text-[#dfb55e]" />
                <span>{bottomPlayer.capturedCards.length}</span>
              </div>
              <ScoutChip
                count={bottomPlayer.scoutChips}
                size="sm"
                label={
                  state.isTwoPlayer
                    ? `${bottomPlayer.scoutChips} Scout chips left (+1 pt each if unspent)`
                    : `${bottomPlayer.scoutChips} Scout chips earned (+1 pt each)`
                }
              />
              {!state.isTwoPlayer && (
                <ScoutAndShowBadge
                  available={!bottomPlayer.usedScoutAndShow}
                  active={scoutMode === 'scout_and_show' || state.phase === 'scout_and_show_play'}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible recent action history drawer */}
      <AnimatePresence>
        {showLog && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            className="fixed top-14 right-3 sm:right-5 z-40 w-72 max-h-[60dvh] rounded-2xl walnut-panel p-4 flex flex-col"
          >
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#dfb55e]">
                Table Log
              </h3>
              <button
                type="button"
                onClick={() => setShowLog(false)}
                className="text-[#cfb58e] hover:text-white cursor-pointer"
                aria-label="Close log"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scout-scroll space-y-1.5 text-xs text-[#ecd9b7]">
              {state.actionLog.length === 0 ? (
                <p className="text-[#b89a74] italic">No plays yet this match.</p>
              ) : (
                state.actionLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-1.5 px-2 rounded-lg bg-[#20130b]/70 border border-[#8e6740]/20"
                  >
                    <span className="text-[10px] font-bold text-[#c79d52] mr-1.5">
                      R{entry.round}
                    </span>
                    <span>{entry.description}</span>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Privacy handoff screen (Local Multiplayer) */}
      <AnimatePresence>
        {state.pendingHandoff && state.handoffReason && (
          <HandoffScreen
            player={currentPlayer}
            reason={state.handoffReason}
            roundNumber={state.roundNumber}
            totalRounds={state.totalRounds}
            onReady={() => {
              soundEngine.unlock();
              soundEngine.playSelect();
              onStateChange(acknowledgeHandoff(state));
            }}
          />
        )}
      </AnimatePresence>

      {/* Round summary */}
      {state.phase === 'round_end' && state.lastRoundSummary && (
        <RoundSummary
          summary={state.lastRoundSummary}
          totalRounds={state.totalRounds}
          isTwoPlayer={state.isTwoPlayer}
          onContinue={handleContinueFromRound}
        />
      )}

      {/* Final results */}
      {state.phase === 'game_end' && (
        <FinalResults
          state={state}
          onRestart={onRestart}
          onReturnToMenu={onReturnToMenu}
        />
      )}

      {/* In-game pause menu */}
      <AnimatePresence>
        {paused && (
          <PauseMenu
            settings={settings}
            onUpdateSettings={onUpdateSettings}
            onResume={() => setPaused(false)}
            onOpenRules={() => {
              setPaused(false);
              onOpenRules();
            }}
            onOpenSettings={() => {
              setPaused(false);
              onOpenSettings();
            }}
            onRestart={() => {
              setPaused(false);
              onRestart();
            }}
            onReturnToMenu={() => {
              setPaused(false);
              onReturnToMenu();
            }}
          />
        )}
      </AnimatePresence>
    </WoodTable>
  );
};
