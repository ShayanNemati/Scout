import type { CardInstance } from './types';

/**
 * Generates all 45 unique dual-value cards of official Scout (pairs 1..10, a < b).
 */
export function createFullDeck(): CardInstance[] {
  const deck: CardInstance[] = [];
  for (let a = 1; a <= 10; a++) {
    for (let b = a + 1; b <= 10; b++) {
      deck.push({
        id: `card-${a}-${b}`,
        values: [a, b],
        flipped: false,
      });
    }
  }
  return deck;
}

/**
 * Official Scout deck filtering by player count:
 * - 2 players: Remove 9/10 card (44 cards, split into two 22-card halves)
 * - 3 players: Remove all cards containing 10 (36 cards, 12 each)
 * - 4 players: Remove 9/10 card (44 cards, 11 each)
 * - 5 players: Use all 45 cards (9 each)
 */
export function createDeckForPlayerCount(playerCount: number): CardInstance[] {
  const full = createFullDeck();
  if (playerCount === 3) {
    return full.filter((c) => c.values[0] !== 10 && c.values[1] !== 10);
  }
  if (playerCount === 2 || playerCount === 4) {
    return full.filter((c) => !(c.values[0] === 9 && c.values[1] === 10));
  }
  return full;
}

/**
 * Fisher-Yates shuffle that also randomizes each card's initial orientation.
 */
export function shuffleDeck(
  cards: CardInstance[],
  rng: () => number = Math.random
): CardInstance[] {
  const copy: CardInstance[] = cards.map((card) => ({
    ...card,
    flipped: rng() < 0.5,
  }));
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getCardsPerPlayer(playerCount: number): number {
  switch (playerCount) {
    case 2:
      return 11;
    case 3:
      return 12;
    case 4:
      return 11;
    case 5:
      return 9;
    default:
      throw new Error(`Unsupported player count: ${playerCount}. Must be 2-5.`);
  }
}

export function dealRoundHands(
  deck: CardInstance[],
  playerCount: number
): CardInstance[][] {
  const cardsPerPlayer = getCardsPerPlayer(playerCount);
  const hands: CardInstance[][] = [];
  for (let p = 0; p < playerCount; p++) {
    const start = p * cardsPerPlayer;
    hands.push(deck.slice(start, start + cardsPerPlayer));
  }
  return hands;
}

/**
 * Finds the index of the player holding the 1/2 card, or null if not present
 * (which can happen in 2-player round 1 when 1/2 is in the reserved half).
 */
export function findStarterByOneTwoCard(hands: CardInstance[][]): number | null {
  for (let i = 0; i < hands.length; i++) {
    if (hands[i].some((c) => c.values[0] === 1 && c.values[1] === 2)) {
      return i;
    }
  }
  return null;
}
