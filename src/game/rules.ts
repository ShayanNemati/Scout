import {
  getActiveValue,
  type ActivePlay,
  type CardInstance,
  type ComboInfo,
  type GameState,
  type ScoutAndShowOption,
  type ScoutMove,
  type ScoutSide,
  type ShowMove,
} from './types';

/**
 * Evaluates a contiguous array of cards and returns its ComboInfo if valid,
 * or null if the cards do not form a legal Scout combination.
 */
export function evaluateCombo(cards: CardInstance[]): ComboInfo | null {
  if (cards.length === 0) return null;
  const values = cards.map(getActiveValue);

  if (values.length === 1) {
    return {
      type: 'single',
      length: 1,
      value: values[0],
      values,
    };
  }

  // Check matching set (all identical values)
  const first = values[0];
  if (values.every((v) => v === first)) {
    return {
      type: 'set',
      length: values.length,
      value: first,
      values,
    };
  }

  // Check consecutive run (ascending or descending by exactly 1 per step)
  let ascending = true;
  let descending = true;
  for (let i = 1; i < values.length; i++) {
    if (values[i] !== values[i - 1] + 1) ascending = false;
    if (values[i] !== values[i - 1] - 1) descending = false;
  }

  if (ascending || descending) {
    return {
      type: 'run',
      length: values.length,
      value: Math.min(...values),
      values,
      ascending,
    };
  }

  return null;
}

/**
 * Returns true iff candidate strictly beats target under official Scout rules:
 * 1. More cards always beats fewer cards.
 * 2. Equal length: Set (same numbers) beats Run (consecutive numbers).
 * 3. Equal length and type: Higher value (for runs, higher minimum) beats lower.
 * 4. Equal strength does NOT beat.
 */
export function comboBeats(candidate: ComboInfo, target: ComboInfo | null): boolean {
  if (!target) return true;

  if (candidate.length !== target.length) {
    return candidate.length > target.length;
  }

  if (candidate.type !== target.type) {
    return candidate.type === 'set' && target.type === 'run';
  }

  return candidate.value > target.value;
}

/**
 * Returns a human-readable reason why a selection is valid or invalid.
 */
export function validateSelection(
  hand: CardInstance[],
  selectedIndices: number[],
  activePlay: ActivePlay | null
): {
  valid: boolean;
  combo: ComboInfo | null;
  reason: string;
} {
  if (selectedIndices.length === 0) {
    return { valid: false, combo: null, reason: 'Select adjacent cards to show' };
  }

  const sorted = [...selectedIndices].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i] < 0 || sorted[i] >= hand.length) {
      return { valid: false, combo: null, reason: 'Invalid card selection' };
    }
    if (i > 0 && sorted[i] !== sorted[i - 1] + 1) {
      return {
        valid: false,
        combo: null,
        reason: 'Cards must be adjacent in your hand',
      };
    }
  }

  const cards = sorted.map((idx) => hand[idx]);
  const combo = evaluateCombo(cards);
  if (!combo) {
    return {
      valid: false,
      combo: null,
      reason: 'Must be matching values or consecutive numbers',
    };
  }

  if (!activePlay) {
    return {
      valid: true,
      combo,
      reason: `Valid ${formatComboLabel(combo)}`,
    };
  }

  if (!comboBeats(combo, activePlay.combo)) {
    const needed = explainWhyWeaker(combo, activePlay.combo);
    return {
      valid: false,
      combo,
      reason: needed,
    };
  }

  return {
    valid: true,
    combo,
    reason: `Beats table ${formatComboLabel(activePlay.combo)}`,
  };
}

export function formatComboLabel(combo: ComboInfo): string {
  if (combo.type === 'single') return `single ${combo.value}`;
  if (combo.type === 'set') return `${combo.length}× ${combo.value}`;
  return `run ${combo.values.join('-')}`;
}

export function explainWhyWeaker(candidate: ComboInfo, target: ComboInfo): string {
  if (candidate.length < target.length) {
    return `Need at least ${target.length} cards to beat ${formatComboLabel(target)}`;
  }
  if (candidate.type === 'run' && target.type === 'set') {
    return `Runs cannot beat a set of the same length (${formatComboLabel(target)})`;
  }
  return `Must be higher than ${formatComboLabel(target)}`;
}

/**
 * Enumerates every legal Show move from a hand against an optional activePlay.
 */
export function getLegalShows(
  hand: CardInstance[],
  activePlay: ActivePlay | null
): ShowMove[] {
  const moves: ShowMove[] = [];
  for (let start = 0; start < hand.length; start++) {
    for (let end = start; end < hand.length; end++) {
      const slice = hand.slice(start, end + 1);
      const combo = evaluateCombo(slice);
      if (!combo) {
        // If length >= 2 isn't valid (neither all-equal nor consecutive),
        // extending further can never turn it valid.
        if (slice.length >= 2) break;
        continue;
      }
      if (comboBeats(combo, activePlay?.combo ?? null)) {
        moves.push({ startIndex: start, endIndex: end, combo });
      }
    }
  }
  return moves;
}

/**
 * Computes the remaining ActivePlay after removing one card from the left or right.
 */
export function removeCardFromActivePlay(
  activePlay: ActivePlay,
  side: ScoutSide
): { card: CardInstance; remaining: ActivePlay | null } {
  const cards = [...activePlay.cards];
  const card = side === 'left' ? cards.shift()! : cards.pop()!;
  if (cards.length === 0) {
    return { card, remaining: null };
  }
  const combo = evaluateCombo(cards);
  if (!combo) {
    throw new Error('Invariant violated: remaining activePlay cards are not a valid combo.');
  }
  return {
    card,
    remaining: {
      cards,
      ownerId: activePlay.ownerId,
      combo,
    },
  };
}

/**
 * Returns a new hand array with card inserted at insertIndex (0..hand.length)
 * using the specified orientation.
 */
export function insertScoutedCard(
  hand: CardInstance[],
  card: CardInstance,
  flipped: boolean,
  insertIndex: number
): CardInstance[] {
  const clamped = Math.max(0, Math.min(hand.length, insertIndex));
  const placed: CardInstance = { ...card, flipped };
  return [...hand.slice(0, clamped), placed, ...hand.slice(clamped)];
}

/**
 * Returns the distinct scout sides available. If the active play has only 1 card,
 * only 'left' is returned to avoid duplicate moves.
 */
export function getAvailableScoutSides(activePlay: ActivePlay | null): ScoutSide[] {
  if (!activePlay || activePlay.cards.length === 0) return [];
  if (activePlay.cards.length === 1) return ['left'];
  return ['left', 'right'];
}

export function canScoutNormally(state: GameState): boolean {
  if (state.phase !== 'turn') return false;
  if (!state.activePlay) return false;
  if (state.isTwoPlayer) {
    const player = state.players[state.currentPlayerIndex];
    return player.scoutChips > 0;
  }
  return true;
}

/**
 * Enumerates all legal Scout moves on the current state.
 */
export function getLegalScouts(state: GameState): ScoutMove[] {
  if (!canScoutNormally(state) || !state.activePlay) return [];
  const handLen = state.players[state.currentPlayerIndex].hand.length;
  const sides = getAvailableScoutSides(state.activePlay);
  const moves: ScoutMove[] = [];
  for (const side of sides) {
    for (const flipped of [false, true]) {
      for (let insertIndex = 0; insertIndex <= handLen; insertIndex++) {
        moves.push({ side, flipped, insertIndex });
      }
    }
  }
  return moves;
}

/**
 * Enumerates every valid Scout & Show sequence (3-5 player games only).
 * Official rule: You may only declare Scout & Show if you can immediately follow
 * the scout with a legal Show beating the remaining active play.
 */
export function getLegalScoutAndShowOptions(state: GameState): ScoutAndShowOption[] {
  if (state.isTwoPlayer || state.phase !== 'turn' || !state.activePlay) {
    return [];
  }
  const player = state.players[state.currentPlayerIndex];
  if (player.usedScoutAndShow) return [];

  const options: ScoutAndShowOption[] = [];
  const sides = getAvailableScoutSides(state.activePlay);

  for (const side of sides) {
    const { card, remaining } = removeCardFromActivePlay(state.activePlay, side);
    for (const flipped of [false, true]) {
      for (let insertIndex = 0; insertIndex <= player.hand.length; insertIndex++) {
        const nextHand = insertScoutedCard(player.hand, card, flipped, insertIndex);
        const validShows = getLegalShows(nextHand, remaining);
        if (validShows.length > 0) {
          options.push({
            scout: { side, flipped, insertIndex },
            validShows,
          });
        }
      }
    }
  }

  return options;
}

export function canScoutAndShow(state: GameState): boolean {
  if (state.isTwoPlayer || state.phase !== 'turn' || !state.activePlay) {
    return false;
  }
  const player = state.players[state.currentPlayerIndex];
  if (player.usedScoutAndShow) return false;
  // Fast short-circuit check
  const sides = getAvailableScoutSides(state.activePlay);
  for (const side of sides) {
    const { card, remaining } = removeCardFromActivePlay(state.activePlay, side);
    for (const flipped of [false, true]) {
      for (let insertIndex = 0; insertIndex <= player.hand.length; insertIndex++) {
        const nextHand = insertScoutedCard(player.hand, card, flipped, insertIndex);
        if (getLegalShows(nextHand, remaining).length > 0) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Computes which insertion indices are valid during Scout & Show for a given
 * chosen scout side and flip state.
 */
export function getValidInsertIndicesForScoutAndShow(
  hand: CardInstance[],
  activePlay: ActivePlay,
  side: ScoutSide,
  flipped: boolean
): number[] {
  const { card, remaining } = removeCardFromActivePlay(activePlay, side);
  const indices: number[] = [];
  for (let i = 0; i <= hand.length; i++) {
    const nextHand = insertScoutedCard(hand, card, flipped, i);
    if (getLegalShows(nextHand, remaining).length > 0) {
      indices.push(i);
    }
  }
  return indices;
}
