import type {
  GameState,
  PlayerRoundScore,
  RoundEndReason,
  RoundSummaryData,
} from './types';

/**
 * Calculates official Scout round scores:
 * - +1 per captured card in scoring pile
 * - +1 per scout chip (collected from opponents in 3-5p; unspent personal chips in 2p)
 * - -1 per card remaining in hand
 *   EXCEPTION (3-5p only): If round ended by 'full_circle', the owner of the
 *   unbeaten active play does NOT lose points for remaining cards in hand.
 * - Unused Scout & Show token is worth 0 points.
 */
export function calculateRoundScores(
  state: GameState,
  reason: RoundEndReason,
  triggerPlayerId: string
): RoundSummaryData {
  const activeOwnerId = state.activePlay?.ownerId ?? null;

  const scores: PlayerRoundScore[] = state.players.map((player) => {
    const capturedPoints = player.capturedCards.length;
    const chipPoints = player.scoutChips;
    const exemptFromHandPenalty =
      !state.isTwoPlayer &&
      reason === 'full_circle' &&
      activeOwnerId !== null &&
      player.id === activeOwnerId;
    const handCount = player.hand.length;
    const handPenalty = exemptFromHandPenalty ? 0 : -handCount;
    const roundScore = capturedPoints + chipPoints + handPenalty;
    const cumulativeScore = player.totalScore + roundScore;

    return {
      playerId: player.id,
      playerName: player.name,
      capturedPoints,
      chipPoints,
      handPenalty,
      handCount,
      exemptFromHandPenalty,
      roundScore,
      cumulativeScore,
    };
  });

  return {
    roundNumber: state.roundNumber,
    reason,
    triggerPlayerId,
    scores,
  };
}

/**
 * Official Scout tie rule: "If there is a tie, share the taste of victory!"
 */
export function determineWinnerIds(state: GameState): string[] {
  if (state.players.length === 0) return [];
  const maxScore = Math.max(...state.players.map((p) => p.totalScore));
  return state.players
    .filter((p) => p.totalScore === maxScore)
    .map((p) => p.id);
}
