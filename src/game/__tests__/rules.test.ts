import { describe, expect, it } from 'vitest';
import { chooseAIFlipOrientation, chooseAIMove } from '../ai';
import {
  createDeckForPlayerCount,
  createFullDeck,
  getCardsPerPlayer,
  shuffleDeck,
} from '../deck';
import {
  advanceFromRoundEnd,
  applyScout,
  applyShow,
  confirmHandOrientation,
  createInitialGameState,
} from '../engine';
import {
  canScoutAndShow,
  comboBeats,
  evaluateCombo,
  getLegalShows,
  validateSelection,
} from '../rules';
import {
  AI_PERSONAS,
  PLAYER_COLORS,
  flipEntireHand,
  type CardInstance,
  type GameConfig,
} from '../types';

function makeCard(a: number, b: number, flipped = false): CardInstance {
  return { id: `test-${a}-${b}-${Math.random()}`, values: [a, b], flipped };
}

function makeConfig(playerCount: number, mode: 'local' | 'ai' = 'ai'): GameConfig {
  return {
    mode,
    aiDifficulty: 'hard',
    players: Array.from({ length: playerCount }, (_, i) => ({
      id: `p${i + 1}`,
      name: i === 0 ? 'You' : AI_PERSONAS[i - 1].name,
      isAI: mode === 'ai' ? i > 0 : false,
      difficulty: i === 1 ? 'easy' : i === 2 ? 'medium' : 'hard',
      color: PLAYER_COLORS[i],
      avatarIcon: 'star',
    })),
  };
}

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('Scout deck composition', () => {
  it('generates exactly 45 unique pairs from 1 to 10', () => {
    const deck = createFullDeck();
    expect(deck).toHaveLength(45);
    const keys = new Set(deck.map((c) => `${c.values[0]}-${c.values[1]}`));
    expect(keys.size).toBe(45);
  });

  it('removes correct cards for each player count', () => {
    const d2 = createDeckForPlayerCount(2);
    expect(d2).toHaveLength(44);
    expect(d2.some((c) => c.values[0] === 9 && c.values[1] === 10)).toBe(false);
    expect(getCardsPerPlayer(2)).toBe(11);

    const d3 = createDeckForPlayerCount(3);
    expect(d3).toHaveLength(36);
    expect(d3.some((c) => c.values[0] === 10 || c.values[1] === 10)).toBe(false);
    expect(getCardsPerPlayer(3)).toBe(12);

    const d4 = createDeckForPlayerCount(4);
    expect(d4).toHaveLength(44);
    expect(d4.some((c) => c.values[0] === 9 && c.values[1] === 10)).toBe(false);
    expect(getCardsPerPlayer(4)).toBe(11);

    const d5 = createDeckForPlayerCount(5);
    expect(d5).toHaveLength(45);
    expect(getCardsPerPlayer(5)).toBe(9);
  });

  it('shuffles without losing cards and randomizes flips', () => {
    const rng = seededRng(42);
    const deck = createFullDeck();
    const shuffled = shuffleDeck(deck, rng);
    expect(shuffled).toHaveLength(45);
    expect(shuffled.some((c) => c.flipped)).toBe(true);
    expect(shuffled.some((c) => !c.flipped)).toBe(true);
  });
});

describe('Scout combo evaluation and comparison', () => {
  it('evaluates singles, sets, ascending runs, and descending runs', () => {
    expect(evaluateCombo([makeCard(5, 8)])).toMatchObject({
      type: 'single',
      length: 1,
      value: 5,
    });
    expect(evaluateCombo([makeCard(4, 9), makeCard(4, 1), makeCard(4, 7)])).toMatchObject({
      type: 'set',
      length: 3,
      value: 4,
    });
    expect(evaluateCombo([makeCard(3, 9), makeCard(4, 1), makeCard(5, 8)])).toMatchObject({
      type: 'run',
      length: 3,
      value: 3,
      ascending: true,
    });
    expect(evaluateCombo([makeCard(7, 1), makeCard(6, 2), makeCard(5, 3)])).toMatchObject({
      type: 'run',
      length: 3,
      value: 5,
      ascending: false,
    });
    // Non-consecutive or gapped cards are invalid
    expect(evaluateCombo([makeCard(2, 9), makeCard(4, 9)])).toBeNull();
    expect(evaluateCombo([makeCard(3, 9), makeCard(4, 9), makeCard(3, 8)])).toBeNull();
  });

  it('enforces official combo hierarchy strictly', () => {
    const single10 = evaluateCombo([makeCard(10, 1)])!;
    const run12 = evaluateCombo([makeCard(1, 5), makeCard(2, 6)])!;
    const run910 = evaluateCombo([makeCard(9, 1), makeCard(10, 2)])!;
    const set11 = evaluateCombo([makeCard(1, 8), makeCard(1, 9)])!;
    const set22 = evaluateCombo([makeCard(2, 8), makeCard(2, 9)])!;
    const run123 = evaluateCombo([makeCard(1, 9), makeCard(2, 8), makeCard(3, 7)])!;

    // Longer beats shorter
    expect(comboBeats(run12, single10)).toBe(true);
    expect(comboBeats(run123, set22)).toBe(true);
    expect(comboBeats(set22, run123)).toBe(false);

    // Same length: set beats run even if 1-1 vs 9-10
    expect(comboBeats(set11, run910)).toBe(true);
    expect(comboBeats(run910, set11)).toBe(false);

    // Same length & type: higher value beats lower; equal fails
    expect(comboBeats(set22, set11)).toBe(true);
    expect(comboBeats(set11, set11)).toBe(false);
    expect(comboBeats(run910, run12)).toBe(true);
    expect(comboBeats(run12, run12)).toBe(false);
  });

  it('validates adjacency and flipping hand reverses order and flips values', () => {
    const hand = [makeCard(1, 9), makeCard(2, 8), makeCard(3, 7)];
    expect(validateSelection(hand, [0, 2], null).valid).toBe(false);
    expect(validateSelection(hand, [0, 1], null).valid).toBe(true);

    const flipped = flipEntireHand(hand);
    expect(flipped.map((c) => (c.flipped ? c.values[1] : c.values[0]))).toEqual([
      7, 8, 9,
    ]);
  });
});

describe('Scout gameplay rules and edge cases', () => {
  it('supports full-circle round end with owner exempt from hand penalty (3-5p)', () => {
    let state = createInitialGameState(makeConfig(3, 'local'), seededRng(101));
    // Force known hands and skip flip phase
    state = {
      ...state,
      phase: 'turn',
      pendingHandoff: false,
      handoffReason: null,
      roundStarterIndex: 0,
      currentPlayerIndex: 0,
      players: state.players.map((p, i) => ({
        ...p,
        hasConfirmedFlip: true,
        hand:
          i === 0
            ? [makeCard(8, 1), makeCard(8, 2), makeCard(8, 3), makeCard(2, 5)]
            : [makeCard(1, 4), makeCard(3, 6), makeCard(5, 7)],
        capturedCards: [],
        scoutChips: 0,
        usedScoutAndShow: false,
      })),
    };

    // Player 0 shows triple 8s (leaves 1 card in hand)
    state = applyShow(state, 0, 2);
    expect(state.activePlay?.ownerId).toBe('p1');
    expect(state.currentPlayerIndex).toBe(1);

    // Player 1 scouts left card
    state = applyScout(state, 'left', false, 0);
    expect(state.players[0].scoutChips).toBe(1);
    expect(state.currentPlayerIndex).toBe(2);

    // Player 2 scouts right card -> returns to Player 0 -> full_circle!
    state = applyScout(state, 'right', true, 1);
    expect(state.phase).toBe('round_end');
    expect(state.lastRoundSummary?.reason).toBe('full_circle');

    const p1Score = state.lastRoundSummary!.scores.find((s) => s.playerId === 'p1')!;
    expect(p1Score.exemptFromHandPenalty).toBe(true);
    expect(p1Score.handPenalty).toBe(0);
    expect(p1Score.chipPoints).toBe(2);
    expect(p1Score.roundScore).toBe(2);

    const p2Score = state.lastRoundSummary!.scores.find((s) => s.playerId === 'p2')!;
    expect(p2Score.exemptFromHandPenalty).toBe(false);
    expect(p2Score.handPenalty).toBe(-4);
  });

  it('enforces Scout & Show validity and two-step execution in 3-5p', () => {
    let state = createInitialGameState(makeConfig(4, 'local'), seededRng(7));
    state = {
      ...state,
      phase: 'turn',
      pendingHandoff: false,
      handoffReason: null,
      roundStarterIndex: 0,
      currentPlayerIndex: 1,
      activePlay: {
        ownerId: 'p1',
        cards: [makeCard(5, 1), makeCard(5, 2)],
        combo: { type: 'set', length: 2, value: 5, values: [5, 5] },
      },
      players: state.players.map((p, i) => ({
        ...p,
        hasConfirmedFlip: true,
        hand: i === 1 ? [makeCard(6, 1), makeCard(7, 2)] : [makeCard(2, 3), makeCard(4, 9)],
        scoutChips: 0,
        usedScoutAndShow: false,
      })),
    };

    // P2 has [6, 7] (run of 2, loses to set 5-5).
    // If P2 scouts a 5 from activePlay (leaving single 5), P2 can insert it anywhere
    // and beat single 5 with 5-6-7 or even 6-7!
    expect(canScoutAndShow(state)).toBe(true);

    // Execute Scout & Show
    state = applyScout(state, 'left', false, 0, true);
    expect(state.phase).toBe('scout_and_show_play');
    expect(state.players[1].usedScoutAndShow).toBe(true);
    expect(state.players[0].scoutChips).toBe(1);
    expect(state.currentPlayerIndex).toBe(1);

    // Now P2 immediately shows 5-6-7 (emptying hand -> round_end!)
    state = applyShow(state, 0, 2);
    expect(state.phase).toBe('round_end');
    expect(state.lastRoundSummary?.reason).toBe('empty_hand');
    expect(state.players[1].capturedCards).toHaveLength(1);
  });

  it('implements official 2-player variant (3 chips, consecutive scouting, no Scout & Show)', () => {
    let state = createInitialGameState(makeConfig(2, 'local'), seededRng(99));
    expect(state.isTwoPlayer).toBe(true);
    expect(state.totalRounds).toBe(2);
    expect(state.reservedDeck).toHaveLength(22);
    expect(state.players[0].scoutChips).toBe(3);
    expect(state.players[1].scoutChips).toBe(3);
    expect(canScoutAndShow(state)).toBe(false);

    state = {
      ...state,
      phase: 'turn',
      pendingHandoff: false,
      currentPlayerIndex: 0,
      players: state.players.map((p, i) => ({
        ...p,
        hasConfirmedFlip: true,
        hand: i === 0 ? [makeCard(9, 1), makeCard(9, 2), makeCard(9, 3)] : [makeCard(1, 2), makeCard(3, 4)],
      })),
    };

    state = applyShow(state, 0, 1); // P1 shows 9-9
    expect(state.currentPlayerIndex).toBe(1);

    // P2 scouts: spends own chip, P1 does NOT get chip, turn stays on P2!
    state = applyScout(state, 'left', false, 0);
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.players[1].scoutChips).toBe(2);
    expect(state.players[0].scoutChips).toBe(3);
    expect(state.centerScoutChips).toBe(1);
    expect(state.consecutiveScoutCount).toBe(1);

    // P2 scouts last card of 9-9 -> table becomes empty, P2 still has turn
    state = applyScout(state, 'left', false, 0);
    expect(state.activePlay).toBeNull();
    expect(state.currentPlayerIndex).toBe(1);
    expect(state.players[1].scoutChips).toBe(1);
    expect(getLegalShows(state.players[1].hand, state.activePlay).length).toBeGreaterThan(0);

    // P2 plays a show -> turn passes back to P1
    state = applyShow(state, 0, 0);
    expect(state.currentPlayerIndex).toBe(0);
  });

  it('ends 2-player round when a player has 0 scout chips and cannot Show', () => {
    let state = createInitialGameState(makeConfig(2, 'local'), seededRng(5));
    state = {
      ...state,
      phase: 'turn',
      pendingHandoff: false,
      currentPlayerIndex: 0,
      players: [
        {
          ...state.players[0],
          hasConfirmedFlip: true,
          scoutChips: 2,
          hand: [makeCard(8, 1), makeCard(8, 2), makeCard(2, 3)],
        },
        {
          ...state.players[1],
          hasConfirmedFlip: true,
          scoutChips: 0,
          hand: [makeCard(1, 3), makeCard(4, 6)],
        },
      ],
    };

    state = applyShow(state, 0, 1); // P1 plays 8-8; P2 has 0 chips & can't beat 8-8
    expect(state.phase).toBe('round_end');
    expect(state.lastRoundSummary?.reason).toBe('two_player_exhausted');
    expect(state.lastRoundSummary!.scores[0].chipPoints).toBe(2);
    expect(state.lastRoundSummary!.scores[1].chipPoints).toBe(0);
  });
});

describe('Full game AI simulations across all player counts (2-5)', () => {
  for (const count of [2, 3, 4, 5]) {
    it(`completes a full ${count}-player game with AI players without illegal states`, () => {
      const rng = seededRng(1000 + count);
      const config = makeConfig(count, 'ai');
      config.players = config.players.map((p) => ({ ...p, isAI: true }));
      let state = createInitialGameState(config, rng);
      let safety = 0;

      while (state.phase !== 'game_end') {
        safety++;
        expect(safety).toBeLessThan(800);

        if (state.phase === 'flip_decision') {
          const current = state.players[state.currentPlayerIndex];
          const shouldFlip = chooseAIFlipOrientation(current.hand, current.difficulty, rng);
          state = confirmHandOrientation(state, current.id, shouldFlip);
        } else if (state.phase === 'turn' || state.phase === 'scout_and_show_play') {
          const current = state.players[state.currentPlayerIndex];
          const decision = chooseAIMove(state, current.difficulty, rng);
          if (decision.type === 'show') {
            state = applyShow(state, decision.move.startIndex, decision.move.endIndex);
          } else if (decision.type === 'scout') {
            state = applyScout(
              state,
              decision.move.side,
              decision.move.flipped,
              decision.move.insertIndex,
              false
            );
          } else {
            state = applyScout(
              state,
              decision.scout.side,
              decision.scout.flipped,
              decision.scout.insertIndex,
              true
            );
            state = applyShow(state, decision.show.startIndex, decision.show.endIndex);
          }
        } else if (state.phase === 'round_end') {
          state = advanceFromRoundEnd(state, rng);
        }
      }

      expect(state.roundHistory).toHaveLength(count);
      expect(state.winnerIds.length).toBeGreaterThanOrEqual(1);
    });
  }
});
