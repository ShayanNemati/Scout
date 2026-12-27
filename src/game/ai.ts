import {
  getLegalScoutAndShowOptions,
  getLegalScouts,
  getLegalShows,
  insertScoutedCard,
  removeCardFromActivePlay,
} from './rules';
import {
  flipEntireHand,
  getActiveValue,
  type AIDifficulty,
  type CardInstance,
  type ComboInfo,
  type GameState,
  type ScoutMove,
  type ShowMove,
} from './types';

export type AIDecision =
  | { type: 'show'; move: ShowMove }
  | { type: 'scout'; move: ScoutMove; asScoutAndShow: false }
  | { type: 'scout_and_show'; scout: ScoutMove; show: ShowMove };

function seededJitter(rng: () => number, amplitude: number): number {
  return (rng() * 2 - 1) * amplitude;
}

/**
 * Heuristic score of a hand's structure (used for orientation decisions & lookahead).
 * Rewards long runs, high sets, and fewer awkward isolated single cards.
 */
export function evaluateHandQuality(hand: CardInstance[]): number {
  if (hand.length === 0) return 50;

  const vals = hand.map(getActiveValue);
  let score = 0;

  // Find maximal runs and sets across the hand
  let i = 0;
  let maxComboLen = 1;
  let setCount = 0;
  let runCount = 0;

  while (i < vals.length) {
    // Check set length starting at i
    let setEnd = i;
    while (setEnd + 1 < vals.length && vals[setEnd + 1] === vals[i]) {
      setEnd++;
    }
    const setLen = setEnd - i + 1;

    // Check ascending run length starting at i
    let ascEnd = i;
    while (ascEnd + 1 < vals.length && vals[ascEnd + 1] === vals[ascEnd] + 1) {
      ascEnd++;
    }
    const ascLen = ascEnd - i + 1;

    // Check descending run length starting at i
    let descEnd = i;
    while (descEnd + 1 < vals.length && vals[descEnd + 1] === vals[descEnd] - 1) {
      descEnd++;
    }
    const descLen = descEnd - i + 1;

    const bestLen = Math.max(setLen, ascLen, descLen);
    if (bestLen > maxComboLen) maxComboLen = bestLen;

    if (setLen >= bestLen && setLen >= 2) {
      // Sets beat runs of same length!
      score += setLen * setLen * 3.4 + vals[i] * 0.45;
      setCount++;
      i += setLen;
    } else if (ascLen >= descLen && ascLen >= 2) {
      score += ascLen * ascLen * 2.5 + vals[i] * 0.25;
      runCount++;
      i += ascLen;
    } else if (descLen >= 2) {
      score += descLen * descLen * 2.5 + vals[descEnd] * 0.25;
      runCount++;
      i += descLen;
    } else {
      // Isolated single card penalty
      score -= 1.6;
      // Near-matches (gap of 2) are slightly hopeful scout targets
      if (i + 1 < vals.length && Math.abs(vals[i + 1] - vals[i]) === 2) {
        score += 0.45;
      }
      i++;
    }
  }

  // Bonus for having a strong trump combo
  score += maxComboLen * 2.2 + (setCount + runCount) * 1.1;

  // Mild bonus for strong average values
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  score += avg * 0.3;

  return score;
}

function comboPower(combo: ComboInfo): number {
  const typeWeight = combo.type === 'set' ? 1.5 : combo.type === 'run' ? 0.5 : 0;
  return combo.length * 10 + typeWeight * 3 + combo.value * 0.4;
}

/**
 * Decides whether an AI should flip its entire hand at the start of a round.
 */
export function chooseAIFlipOrientation(
  hand: CardInstance[],
  difficulty: AIDifficulty,
  rng: () => number = Math.random
): boolean {
  if (difficulty === 'easy') {
    return rng() < 0.4;
  }
  const keepScore = evaluateHandQuality(hand);
  const flipScore = evaluateHandQuality(flipEntireHand(hand));
  if (difficulty === 'medium') {
    return flipScore + seededJitter(rng, 2.5) > keepScore;
  }
  return flipScore > keepScore;
}

function scoreShowMove(
  state: GameState,
  hand: CardInstance[],
  move: ShowMove,
  difficulty: AIDifficulty,
  capturedCount: number
): number {
  const nextHand = [
    ...hand.slice(0, move.startIndex),
    ...hand.slice(move.endIndex + 1),
  ];

  // Immediate round win! Always super attractive
  if (nextHand.length === 0) {
    return 1000 + capturedCount * 5;
  }

  const remainingQuality = evaluateHandQuality(nextHand);
  const currentQuality = evaluateHandQuality(hand);
  const handDelta = remainingQuality - currentQuality;
  const playPower = comboPower(move.combo);

  // Reward capturing points on the table
  let score = capturedCount * (difficulty === 'hard' ? 6.2 : 4.5);
  // Shedding cards improves end-of-round score (+1 per card shed)
  score += move.combo.length * (difficulty === 'hard' ? 4.4 : 3.4);
  // Keep hand structure intact! Don't break a 3-set needlessly
  score += handDelta * (difficulty === 'hard' ? 1.25 : 0.85);

  // In Hard mode, consider whether we are playing overkill vs setting a hard-to-beat play
  if (state.activePlay) {
    const excessPower = playPower - comboPower(state.activePlay.combo);
    // Slight preference to save huge trumps early, unless hand is nearly empty
    if (nextHand.length > 3 && excessPower > 12) {
      score -= (excessPower - 10) * (difficulty === 'hard' ? 0.55 : 0.25);
    }
    // Bonus if the table combo is likely hard for opponents to beat (scouting farm!)
    if (!state.isTwoPlayer && move.combo.length >= 3) {
      score += (move.combo.length - 2) * (difficulty === 'hard' ? 2.8 : 1.2);
      if (move.combo.type === 'set') score += 2.2;
    }
  } else {
    // Leading an empty table: play medium-strong multi-card combos to earn scout chips,
    // or shed weak single cards to conserve strong combos.
    if (move.combo.length === 1 && nextHand.length >= 4) {
      score += (10 - move.combo.value) * (difficulty === 'hard' ? 0.8 : 0.4);
    } else if (move.combo.length >= 2) {
      score += move.combo.length * 1.4;
      if (move.combo.type === 'set') score += 1.6;
    }
  }

  // Hard mode: if near end of round (any opponent has <= 2 cards), race to empty hand / capture
  if (difficulty === 'hard') {
    const minOppCards = Math.min(
      ...state.players
        .filter((p) => p.id !== state.players[state.currentPlayerIndex].id)
        .map((p) => p.hand.length)
    );
    if (minOppCards <= 2) {
      score += move.combo.length * 2.5;
      score += capturedCount * 1.5;
    }
    // Bonus for shedding low awkward single cards when leading
    if (!state.activePlay && nextHand.length === 1) {
      const lastVal = getActiveValue(nextHand[0]);
      score += lastVal * 0.45;
    }
    // In 2-player mode, holding scout chips is worth +1 each, so shedding cards cleanly matters
    if (state.isTwoPlayer) {
      score += move.combo.length * 1.8;
    }
  }

  return score;
}

function scoreScoutMove(
  state: GameState,
  hand: CardInstance[],
  move: ScoutMove,
  difficulty: AIDifficulty
): number {
  const activePlay = state.activePlay!;
  const { card, remaining } = removeCardFromActivePlay(activePlay, move.side);
  const nextHand = insertScoutedCard(hand, card, move.flipped, move.insertIndex);

  const beforeQuality = evaluateHandQuality(hand);
  const afterQuality = evaluateHandQuality(nextHand);
  const gain = afterQuality - beforeQuality;

  // Taking a card increases hand count penalty by -1
  let score = -3.0 + gain * (difficulty === 'hard' ? 1.35 : 1.0);

  // In 2-player mode, scouting costs one of our own VP chips (-1 additional VP)
  if (state.isTwoPlayer) {
    score -= 2.6;
  } else {
    // In 3-5p mode, scouting gives the owner +1 VP chip! Slightly discourage helping the leader
    const owner = state.players.find((p) => p.id === activePlay.ownerId);
    const maxScore = Math.max(...state.players.map((p) => p.totalScore));
    if (owner && owner.totalScore === maxScore && difficulty === 'hard') {
      score -= 1.4;
    }
    // Penalize making it easy for the owner to win by full circle
    const playerIdx = state.currentPlayerIndex;
    const nextIdx = (playerIdx + 1) % state.players.length;
    if (remaining && state.players[nextIdx].id === activePlay.ownerId) {
      // Scouting now ENDS the round with owner exempt from hand penalty!
      const ownerHandSize = owner?.hand.length ?? 0;
      if (difficulty === 'hard') {
        score -= ownerHandSize * 2.5 + 6;
      } else {
        score -= 4;
      }
    }
  }

  // Huge bonus if scouting unlocks a stronger beating Show against the remaining active play!
  const beforeShows = getLegalShows(hand, activePlay);
  const afterShows = getLegalShows(nextHand, remaining);
  const newMaxLen = afterShows.reduce((m, s) => Math.max(m, s.combo.length), 0);
  const oldMaxLen = beforeShows.reduce((m, s) => Math.max(m, s.combo.length), 0);
  if (newMaxLen > oldMaxLen) {
    score += (newMaxLen - oldMaxLen) * (difficulty === 'hard' ? 4.8 : 3.2);
  }
  if (beforeShows.length === 0 && afterShows.length > 0) {
    score += difficulty === 'hard' ? 4.2 : 2.6;
  }

  // Bonus if removing this card weakens a strong opponent combo on the table
  if (remaining && remaining.combo.length < activePlay.combo.length) {
    score += 1.6;
  }

  // Slight bonus for checking whether this scout creates a 3+ card run or set at the inserted index
  const vals = nextHand.map(getActiveValue);
  const idx = move.insertIndex;
  const val = vals[idx];
  const leftSame = idx > 0 && vals[idx - 1] === val;
  const rightSame = idx + 1 < vals.length && vals[idx + 1] === val;
  if (leftSame && rightSame) score += 5.5;
  else if (leftSame || rightSame) score += 2.2;

  return score;
}

/**
 * Selects the best move for the current AI player respecting all official Scout rules.
 */
export function chooseAIMove(
  state: GameState,
  difficulty: AIDifficulty,
  rng: () => number = Math.random
): AIDecision {
  const player = state.players[state.currentPlayerIndex];
  const hand = player.hand;
  const legalShows = getLegalShows(hand, state.activePlay);
  const legalScouts = getLegalScouts(state);
  const scoutAndShows = getLegalScoutAndShowOptions(state);

  // Forced Show phase (only if AI ever enters scout_and_show_play directly)
  if (state.phase === 'scout_and_show_play') {
    const best = pickBestShow(state, hand, legalShows, difficulty, rng);
    return { type: 'show', move: best };
  }

  // If no scouting is possible, must Show
  if (legalScouts.length === 0 && scoutAndShows.length === 0) {
    const best = pickBestShow(state, hand, legalShows, difficulty, rng);
    return { type: 'show', move: best };
  }

  // EASY AI: legal, readable, makes occasional suboptimal choices
  if (difficulty === 'easy') {
    // 10% chance to use Scout & Show if available and has >= 4 cards
    if (scoutAndShows.length > 0 && hand.length >= 4 && rng() < 0.12) {
      const opt = scoutAndShows[Math.floor(rng() * scoutAndShows.length)];
      const show = opt.validShows[Math.floor(rng() * opt.validShows.length)];
      return { type: 'scout_and_show', scout: opt.scout, show };
    }
    if (legalShows.length > 0) {
      // Sometimes scout even when it can show (30% chance)
      if (legalScouts.length > 0 && rng() < 0.3) {
        return {
          type: 'scout',
          move: pickEasyScout(hand, legalScouts, state, rng),
          asScoutAndShow: false,
        };
      }
      // Prefer a random shorter valid show
      const sorted = [...legalShows].sort((a, b) => a.combo.length - b.combo.length);
      const pool = sorted.slice(0, Math.min(3, sorted.length));
      return { type: 'show', move: pool[Math.floor(rng() * pool.length)] };
    }
    return {
      type: 'scout',
      move: pickEasyScout(hand, legalScouts, state, rng),
      asScoutAndShow: false,
    };
  }

  // MEDIUM & HARD AI: score all candidate Shows, Scouts, and Scout & Show combos
  let bestDecision: AIDecision | null = null;
  let bestScore = -Infinity;
  const jitter = difficulty === 'medium' ? 2.8 : 0.45;
  const capturedCount = state.activePlay?.cards.length ?? 0;

  for (const show of legalShows) {
    const s =
      scoreShowMove(state, hand, show, difficulty, capturedCount) +
      seededJitter(rng, jitter);
    if (s > bestScore) {
      bestScore = s;
      bestDecision = { type: 'show', move: show };
    }
  }

  for (const scout of legalScouts) {
    const s =
      scoreScoutMove(state, hand, scout, difficulty) +
      seededJitter(rng, jitter);
    if (s > bestScore) {
      bestScore = s;
      bestDecision = { type: 'scout', move: scout, asScoutAndShow: false };
    }
  }

  // Evaluate Scout & Show sequences (only in 3-5p games when token unused)
  if (scoutAndShows.length > 0) {
    // Only evaluate up to top scout placements for instant performance
    const scoredOptions = scoutAndShows
      .map((opt) => {
        const { card, remaining } = removeCardFromActivePlay(
          state.activePlay!,
          opt.scout.side
        );
        const midHand = insertScoutedCard(
          hand,
          card,
          opt.scout.flipped,
          opt.scout.insertIndex
        );
        const remainingCount = remaining?.cards.length ?? 0;
        let bestShowForOpt = opt.validShows[0];
        let bestShowVal = -Infinity;
        for (const show of opt.validShows) {
          const sv = scoreShowMove(state, midHand, show, difficulty, remainingCount);
          if (sv > bestShowVal) {
            bestShowVal = sv;
            bestShowForOpt = show;
          }
        }
        // Slight strategic reserve cost so AI saves Scout & Show for meaningful tempo swings
        const reserveCost =
          hand.length > 6 && bestShowVal < 18
            ? difficulty === 'hard'
              ? 6.5
              : 4.0
            : 2.2;
        const ownerPenalty =
          difficulty === 'hard' && state.activePlay
            ? 1.0
            : 0.4;
        const total =
          bestShowVal - reserveCost - ownerPenalty + seededJitter(rng, jitter);
        return { opt, show: bestShowForOpt, total };
      })
      .sort((a, b) => b.total - a.total);

    if (scoredOptions.length > 0 && scoredOptions[0].total > bestScore) {
      bestScore = scoredOptions[0].total;
      bestDecision = {
        type: 'scout_and_show',
        scout: scoredOptions[0].opt.scout,
        show: scoredOptions[0].show,
      };
    }
  }

  if (!bestDecision) {
    if (legalShows.length > 0) {
      return { type: 'show', move: legalShows[0] };
    }
    return { type: 'scout', move: legalScouts[0], asScoutAndShow: false };
  }

  return bestDecision;
}

function pickBestShow(
  state: GameState,
  hand: CardInstance[],
  legalShows: ShowMove[],
  difficulty: AIDifficulty,
  rng: () => number
): ShowMove {
  const captured = state.activePlay?.cards.length ?? 0;
  let best = legalShows[0];
  let bestScore = -Infinity;
  for (const move of legalShows) {
    const score =
      scoreShowMove(state, hand, move, difficulty, captured) +
      seededJitter(rng, difficulty === 'easy' ? 4 : 0.6);
    if (score > bestScore) {
      bestScore = score;
      best = move;
    }
  }
  return best;
}

function pickEasyScout(
  hand: CardInstance[],
  legalScouts: ScoutMove[],
  state: GameState,
  rng: () => number
): ScoutMove {
  // Easy AI tries to match at least one neighbor half the time; otherwise random
  if (rng() < 0.5 && state.activePlay) {
    const rated = legalScouts.map((m) => ({
      m,
      s: scoreScoutMove(state, hand, m, 'easy') + seededJitter(rng, 4),
    }));
    rated.sort((a, b) => b.s - a.s);
    return rated[0].m;
  }
  return legalScouts[Math.floor(rng() * legalScouts.length)];
}

/**
 * Provides a concise helpful hint move for human players when hints are enabled.
 */
export function getHintForCurrentPlayer(state: GameState): {
  decision: AIDecision;
  label: string;
} | null {
  if (state.phase !== 'turn' && state.phase !== 'scout_and_show_play') {
    return null;
  }
  const decision = chooseAIMove(state, 'hard', () => 0.5);
  if (decision.type === 'show') {
    const { combo } = decision.move;
    const desc =
      combo.type === 'single'
        ? `Show single ${combo.value}`
        : combo.type === 'set'
        ? `Show set ${combo.values.join('-')}`
        : `Show run ${combo.values.join('-')}`;
    return { decision, label: desc };
  }
  if (decision.type === 'scout') {
    const sideLabel = decision.move.side === 'left' ? 'left' : 'right';
    return {
      decision,
      label: `Scout ${sideLabel} card into slot ${decision.move.insertIndex + 1}`,
    };
  }
  const sideLabel = decision.scout.side === 'left' ? 'left' : 'right';
  const showCombo = decision.show.combo;
  const showDesc =
    showCombo.type === 'single'
      ? `single ${showCombo.value}`
      : showCombo.type === 'set'
      ? `set ${showCombo.values.join('-')}`
      : `run ${showCombo.values.join('-')}`;
  return {
    decision,
    label: `Scout & Show: take ${sideLabel} card, then play ${showDesc}`,
  };
}
