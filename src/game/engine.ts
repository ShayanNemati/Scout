import {
  createDeckForPlayerCount,
  dealRoundHands,
  findStarterByOneTwoCard,
  shuffleDeck,
} from './deck';
import {
  canScoutAndShow,
  canScoutNormally,
  comboBeats,
  evaluateCombo,
  formatComboLabel,
  getLegalShows,
  insertScoutedCard,
  removeCardFromActivePlay,
} from './rules';
import { calculateRoundScores, determineWinnerIds } from './scoring';
import {
  flipEntireHand,
  getActiveValue,
  type ActionRecord,
  type GameConfig,
  type GameState,
  type PlayerState,
  type RoundEndReason,
  type ScoutSide,
} from './types';

function addLog(
  state: GameState,
  entry: Omit<ActionRecord, 'id' | 'round'>
): { actionLog: ActionRecord[]; nextActionId: number } {
  const record: ActionRecord = {
    ...entry,
    id: state.nextActionId,
    round: state.roundNumber,
  };
  return {
    actionLog: [record, ...state.actionLog].slice(0, 40),
    nextActionId: state.nextActionId + 1,
  };
}

function finalizeRound(
  state: GameState,
  reason: RoundEndReason,
  triggerPlayerId: string
): GameState {
  const summary = calculateRoundScores(state, reason, triggerPlayerId);
  const updatedPlayers = state.players.map((player) => {
    const scoreRow = summary.scores.find((s) => s.playerId === player.id)!;
    return {
      ...player,
      totalScore: scoreRow.cumulativeScore,
    };
  });

  return {
    ...state,
    players: updatedPlayers,
    phase: 'round_end',
    isScoutAndShowInProgress: false,
    pendingHandoff: false,
    handoffReason: null,
    lastRoundSummary: summary,
    roundHistory: [...state.roundHistory, summary],
    moveCounter: state.moveCounter + 1,
  };
}

function setupRoundHands(
  players: PlayerState[],
  deck: ReturnType<typeof shuffleDeck>,
  isTwoPlayer: boolean
): PlayerState[] {
  const hands = dealRoundHands(deck, players.length);
  return players.map((player, index) => ({
    ...player,
    hand: hands[index],
    capturedCards: [],
    scoutChips: isTwoPlayer ? 3 : 0,
    usedScoutAndShow: isTwoPlayer,
    hasConfirmedFlip: false,
  }));
}

function needsHandoff(state: GameState, nextPlayerIndex: number): boolean {
  if (state.config.mode !== 'local') return false;
  const humanCount = state.players.filter((p) => !p.isAI).length;
  return humanCount > 1 && !state.players[nextPlayerIndex].isAI;
}

export function createInitialGameState(
  config: GameConfig,
  rng: () => number = Math.random
): GameState {
  const playerCount = config.players.length;
  if (playerCount < 2 || playerCount > 5) {
    throw new Error('Scout supports 2 to 5 players.');
  }
  const isTwoPlayer = playerCount === 2;
  const fullDeck = shuffleDeck(createDeckForPlayerCount(playerCount), rng);
  const roundDeck = isTwoPlayer ? fullDeck.slice(0, 22) : fullDeck;
  const reservedDeck = isTwoPlayer ? fullDeck.slice(22, 44) : [];

  const basePlayers: PlayerState[] = config.players.map((cfg) => ({
    id: cfg.id,
    name: cfg.name.trim() || 'Player',
    isAI: cfg.isAI,
    difficulty: cfg.difficulty,
    color: cfg.color,
    avatarIcon: cfg.avatarIcon,
    hand: [],
    capturedCards: [],
    scoutChips: isTwoPlayer ? 3 : 0,
    usedScoutAndShow: isTwoPlayer,
    hasConfirmedFlip: false,
    totalScore: 0,
  }));

  const players = setupRoundHands(basePlayers, roundDeck, isTwoPlayer);
  const starterByCard = findStarterByOneTwoCard(players.map((p) => p.hand));
  const roundStarterIndex = starterByCard ?? 0;

  // For flip decision, start from the first human player (or starter index)
  const firstHumanIdx = players.findIndex((p) => !p.isAI);
  const currentFlipIndex = firstHumanIdx >= 0 ? firstHumanIdx : roundStarterIndex;
  const humanCount = players.filter((p) => !p.isAI).length;

  return {
    config,
    isTwoPlayer,
    roundNumber: 1,
    totalRounds: playerCount,
    reservedDeck,
    centerScoutChips: 0,
    roundStarterIndex,
    currentPlayerIndex: currentFlipIndex,
    players,
    activePlay: null,
    phase: 'flip_decision',
    isScoutAndShowInProgress: false,
    consecutiveScoutCount: 0,
    pendingHandoff: config.mode === 'local' && humanCount > 1,
    handoffReason: config.mode === 'local' && humanCount > 1 ? 'flip' : null,
    roundHistory: [],
    lastRoundSummary: null,
    actionLog: [],
    nextActionId: 1,
    winnerIds: [],
    moveCounter: 0,
  };
}

/**
 * Starts the next round after round_end, rotating the starting player clockwise.
 * If all rounds are complete, transitions to 'game_end'.
 */
export function advanceFromRoundEnd(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'round_end') return state;

  if (state.roundNumber >= state.totalRounds) {
    return {
      ...state,
      phase: 'game_end',
      winnerIds: determineWinnerIds(state),
      pendingHandoff: false,
      handoffReason: null,
    };
  }

  const nextRound = state.roundNumber + 1;
  const playerCount = state.players.length;
  const nextStarterIndex = (state.roundStarterIndex + 1) % playerCount;

  const roundDeck = state.isTwoPlayer
    ? state.reservedDeck
    : shuffleDeck(createDeckForPlayerCount(playerCount), rng);

  const players = setupRoundHands(state.players, roundDeck, state.isTwoPlayer);
  const firstHumanIdx = players.findIndex((p) => !p.isAI);
  const currentFlipIndex = firstHumanIdx >= 0 ? firstHumanIdx : nextStarterIndex;
  const humanCount = players.filter((p) => !p.isAI).length;

  return {
    ...state,
    roundNumber: nextRound,
    reservedDeck: state.isTwoPlayer ? [] : state.reservedDeck,
    centerScoutChips: 0,
    roundStarterIndex: nextStarterIndex,
    currentPlayerIndex: currentFlipIndex,
    players,
    activePlay: null,
    phase: 'flip_decision',
    isScoutAndShowInProgress: false,
    consecutiveScoutCount: 0,
    pendingHandoff: state.config.mode === 'local' && humanCount > 1,
    handoffReason: state.config.mode === 'local' && humanCount > 1 ? 'flip' : null,
    lastRoundSummary: null,
    moveCounter: state.moveCounter + 1,
  };
}

export function acknowledgeHandoff(state: GameState): GameState {
  if (!state.pendingHandoff) return state;
  return {
    ...state,
    pendingHandoff: false,
    handoffReason: null,
  };
}

/**
 * Confirms a player's start-of-round hand orientation (keep or flip entire hand 180°).
 * Once all players confirm, the round begins at roundStarterIndex.
 */
export function confirmHandOrientation(
  state: GameState,
  playerId: string,
  shouldFlip: boolean
): GameState {
  if (state.phase !== 'flip_decision') return state;

  const idx = state.players.findIndex((p) => p.id === playerId);
  if (idx === -1) return state;

  const players = state.players.map((p, i) => {
    if (i !== idx) return p;
    return {
      ...p,
      hand: shouldFlip ? flipEntireHand(p.hand) : p.hand,
      hasConfirmedFlip: true,
    };
  });

  const actor = players[idx];
  const { actionLog, nextActionId } = addLog(state, {
    playerId: actor.id,
    playerName: actor.name,
    kind: 'flip_hand',
    description: shouldFlip
      ? `${actor.name} flipped their hand`
      : `${actor.name} kept their hand orientation`,
  });

  // Check if any human still needs to confirm
  const nextHumanIdx = players.findIndex((p) => !p.isAI && !p.hasConfirmedFlip);
  if (nextHumanIdx !== -1) {
    return {
      ...state,
      players,
      currentPlayerIndex: nextHumanIdx,
      pendingHandoff: state.config.mode === 'local',
      handoffReason: state.config.mode === 'local' ? 'flip' : null,
      actionLog,
      nextActionId,
    };
  }

  // Check if any AI still needs to confirm (caller/controller handles AI flip choice,
  // or if all confirmed, begin round).
  const nextAIIdx = players.findIndex((p) => p.isAI && !p.hasConfirmedFlip);
  if (nextAIIdx !== -1) {
    return {
      ...state,
      players,
      currentPlayerIndex: nextAIIdx,
      pendingHandoff: false,
      handoffReason: null,
      actionLog,
      nextActionId,
    };
  }

  // Everyone confirmed — start the round!
  const starterIdx = state.roundStarterIndex;
  const startState: GameState = {
    ...state,
    players,
    currentPlayerIndex: starterIdx,
    phase: 'turn',
    pendingHandoff: false,
    handoffReason: null,
    actionLog,
    nextActionId,
  };

  if (needsHandoff(startState, starterIdx)) {
    return {
      ...startState,
      pendingHandoff: true,
      handoffReason: 'turn',
    };
  }

  return startState;
}

/**
 * Executes a SHOW action: plays adjacent cards [startIndex..endIndex] from current player's hand.
 */
export function applyShow(
  state: GameState,
  startIndex: number,
  endIndex: number
): GameState {
  if (state.phase !== 'turn' && state.phase !== 'scout_and_show_play') {
    throw new Error(`Cannot Show during phase: ${state.phase}`);
  }

  const playerIdx = state.currentPlayerIndex;
  const player = state.players[playerIdx];

  if (startIndex < 0 || endIndex < startIndex || endIndex >= player.hand.length) {
    throw new Error('Invalid card range for Show.');
  }

  const playedCards = player.hand.slice(startIndex, endIndex + 1);
  const combo = evaluateCombo(playedCards);
  if (!combo) {
    throw new Error('Selected cards do not form a valid Scout combination.');
  }

  if (!comboBeats(combo, state.activePlay?.combo ?? null)) {
    throw new Error('Selected combination does not beat the active play on the table.');
  }

  const captured = state.activePlay ? [...state.activePlay.cards] : [];
  const nextHand = [
    ...player.hand.slice(0, startIndex),
    ...player.hand.slice(endIndex + 1),
  ];

  const wasScoutAndShow = state.phase === 'scout_and_show_play';
  const nextPlayers = state.players.map((p, i) => {
    if (i !== playerIdx) return p;
    return {
      ...p,
      hand: nextHand,
      capturedCards: [...p.capturedCards, ...captured],
    };
  });

  const { actionLog, nextActionId } = addLog(state, {
    playerId: player.id,
    playerName: player.name,
    kind: wasScoutAndShow ? 'scout_and_show_show' : 'show',
    description: `${player.name} showed ${formatComboLabel(combo)}${
      captured.length > 0 ? ` (+${captured.length} captured)` : ''
    }`,
    values: combo.values,
    comboType: combo.type,
  });

  const updatedState: GameState = {
    ...state,
    players: nextPlayers,
    activePlay: {
      cards: playedCards,
      ownerId: player.id,
      combo,
    },
    phase: 'turn',
    isScoutAndShowInProgress: false,
    consecutiveScoutCount: 0,
    actionLog,
    nextActionId,
    moveCounter: state.moveCounter + 1,
  };

  // End condition 1: Current player emptied their hand
  if (nextHand.length === 0) {
    return finalizeRound(updatedState, 'empty_hand', player.id);
  }

  // Advance clockwise to next player
  const nextPlayerIdx = (playerIdx + 1) % updatedState.players.length;
  const advancedState: GameState = {
    ...updatedState,
    currentPlayerIndex: nextPlayerIdx,
  };

  // 2-player end condition: if next player cannot Show AND has 0 Scout chips
  if (advancedState.isTwoPlayer) {
    const nextPlayer = advancedState.players[nextPlayerIdx];
    const hasShow = getLegalShows(nextPlayer.hand, advancedState.activePlay).length > 0;
    if (!hasShow && nextPlayer.scoutChips === 0) {
      return finalizeRound(advancedState, 'two_player_exhausted', nextPlayer.id);
    }
  }

  if (needsHandoff(advancedState, nextPlayerIdx)) {
    return {
      ...advancedState,
      pendingHandoff: true,
      handoffReason: 'turn',
    };
  }

  return advancedState;
}

/**
 * Executes a SCOUT action.
 * If `asScoutAndShow` is true (3-5p only), marks the player's token used and
 * keeps their turn active in phase 'scout_and_show_play' so they must immediately Show.
 */
export function applyScout(
  state: GameState,
  side: ScoutSide,
  flipped: boolean,
  insertIndex: number,
  asScoutAndShow = false
): GameState {
  if (state.phase !== 'turn') {
    throw new Error(`Cannot Scout during phase: ${state.phase}`);
  }
  if (!state.activePlay) {
    throw new Error('Cannot Scout when the table is empty.');
  }

  const playerIdx = state.currentPlayerIndex;
  const player = state.players[playerIdx];

  if (asScoutAndShow) {
    if (state.isTwoPlayer) {
      throw new Error('Scout & Show is not used in 2-player games.');
    }
    if (player.usedScoutAndShow) {
      throw new Error('Scout & Show token has already been used this round.');
    }
  } else if (!canScoutNormally(state)) {
    throw new Error('You have no Scout chips left to scout.');
  }

  const { card, remaining } = removeCardFromActivePlay(state.activePlay, side);
  const nextHand = insertScoutedCard(player.hand, card, flipped, insertIndex);

  if (asScoutAndShow) {
    const showsAfter = getLegalShows(nextHand, remaining);
    if (showsAfter.length === 0) {
      throw new Error(
        'Scout & Show requires at least one valid Show after placing the scouted card.'
      );
    }
  }

  const ownerId = state.activePlay.ownerId;
  const scoutedCard = { ...card, flipped };
  const scoutedVal = getActiveValue(scoutedCard);

  const nextPlayers = state.players.map((p, i) => {
    if (i === playerIdx) {
      return {
        ...p,
        hand: nextHand,
        scoutChips: state.isTwoPlayer ? p.scoutChips - 1 : p.scoutChips,
        usedScoutAndShow: asScoutAndShow ? true : p.usedScoutAndShow,
      };
    }
    // In 3-5 player games, the owner of the scouted set gets +1 Scout chip from supply
    if (!state.isTwoPlayer && p.id === ownerId) {
      return {
        ...p,
        scoutChips: p.scoutChips + 1,
      };
    }
    return p;
  });

  const ownerName = state.players.find((p) => p.id === ownerId)?.name ?? 'opponent';
  const { actionLog, nextActionId } = addLog(state, {
    playerId: player.id,
    playerName: player.name,
    kind: asScoutAndShow ? 'scout_and_show_scout' : 'scout',
    description: state.isTwoPlayer
      ? `${player.name} scouted a ${scoutedVal} (spent 1 chip)`
      : asScoutAndShow
      ? `${player.name} triggered Scout & Show (took ${scoutedVal} from ${ownerName})`
      : `${player.name} scouted ${scoutedVal} from ${ownerName} (+1 chip to ${ownerName})`,
    scoutSide: side,
    scoutedValue: scoutedVal,
    targetOwnerId: ownerId,
  });

  const updatedState: GameState = {
    ...state,
    players: nextPlayers,
    activePlay: remaining,
    centerScoutChips: state.isTwoPlayer
      ? state.centerScoutChips + 1
      : state.centerScoutChips,
    actionLog,
    nextActionId,
    moveCounter: state.moveCounter + 1,
  };

  // Scout & Show: stay on the same player, enter 'scout_and_show_play' phase
  if (asScoutAndShow) {
    return {
      ...updatedState,
      phase: 'scout_and_show_play',
      isScoutAndShowInProgress: true,
      pendingHandoff: false,
      handoffReason: null,
    };
  }

  // 2-player variant: player continues taking consecutive actions until they Show or run out of chips
  if (updatedState.isTwoPlayer) {
    const updatedSelf = updatedState.players[playerIdx];
    const hasShow = getLegalShows(updatedSelf.hand, updatedState.activePlay).length > 0;
    if (!hasShow && updatedSelf.scoutChips === 0 && updatedState.activePlay !== null) {
      return finalizeRound(updatedState, 'two_player_exhausted', updatedSelf.id);
    }
    return {
      ...updatedState,
      consecutiveScoutCount: state.consecutiveScoutCount + 1,
      pendingHandoff: false,
      handoffReason: null,
    };
  }

  // 3-5 player game: advance clockwise
  const nextPlayerIdx = (playerIdx + 1) % updatedState.players.length;
  const advancedState: GameState = {
    ...updatedState,
    currentPlayerIndex: nextPlayerIdx,
    consecutiveScoutCount: 0,
  };

  // End condition 2: turn returned all the way back to the activePlay owner
  if (
    advancedState.activePlay !== null &&
    advancedState.players[nextPlayerIdx].id === advancedState.activePlay.ownerId
  ) {
    return finalizeRound(
      advancedState,
      'full_circle',
      advancedState.players[nextPlayerIdx].id
    );
  }

  if (needsHandoff(advancedState, nextPlayerIdx)) {
    return {
      ...advancedState,
      pendingHandoff: true,
      handoffReason: 'turn',
    };
  }

  return advancedState;
}

export function getAvailableActionsSummary(state: GameState): {
  legalShows: ReturnType<typeof getLegalShows>;
  canScout: boolean;
  canUseScoutAndShow: boolean;
} {
  if (state.phase === 'scout_and_show_play') {
    const player = state.players[state.currentPlayerIndex];
    return {
      legalShows: getLegalShows(player.hand, state.activePlay),
      canScout: false,
      canUseScoutAndShow: false,
    };
  }
  if (state.phase !== 'turn') {
    return { legalShows: [], canScout: false, canUseScoutAndShow: false };
  }
  const player = state.players[state.currentPlayerIndex];
  return {
    legalShows: getLegalShows(player.hand, state.activePlay),
    canScout: canScoutNormally(state),
    canUseScoutAndShow: canScoutAndShow(state),
  };
}
