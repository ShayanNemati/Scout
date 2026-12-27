export type GameMode = 'local' | 'ai';
export type AIDifficulty = 'easy' | 'medium' | 'hard';
export type ComboType = 'single' | 'set' | 'run';
export type ScoutSide = 'left' | 'right';

export type GamePhase =
  | 'flip_decision'
  | 'turn'
  | 'scout_and_show_play'
  | 'round_end'
  | 'game_end';

export type RoundEndReason =
  | 'empty_hand'
  | 'full_circle'
  | 'two_player_exhausted';

export interface CardInstance {
  id: string;
  /** [topValueWhenNotFlipped, topValueWhenFlipped] */
  values: [number, number];
  /** If false, values[0] is active (top). If true, values[1] is active (top). */
  flipped: boolean;
}

export interface ComboInfo {
  type: ComboType;
  length: number;
  /** For single/set: the shared value. For run: the minimum value in the run. */
  value: number;
  /** Active values in hand order */
  values: number[];
  /** True if run is ascending left-to-right, false if descending */
  ascending?: boolean;
}

export interface ActivePlay {
  cards: CardInstance[];
  ownerId: string;
  combo: ComboInfo;
}

export interface PlayerConfig {
  id: string;
  name: string;
  isAI: boolean;
  difficulty: AIDifficulty;
  color: string;
  avatarIcon: string;
}

export interface PlayerState {
  id: string;
  name: string;
  isAI: boolean;
  difficulty: AIDifficulty;
  color: string;
  avatarIcon: string;
  hand: CardInstance[];
  capturedCards: CardInstance[];
  scoutChips: number;
  usedScoutAndShow: boolean;
  hasConfirmedFlip: boolean;
  totalScore: number;
}

export interface PlayerRoundScore {
  playerId: string;
  playerName: string;
  capturedPoints: number;
  chipPoints: number;
  handPenalty: number;
  handCount: number;
  exemptFromHandPenalty: boolean;
  roundScore: number;
  cumulativeScore: number;
}

export interface RoundSummaryData {
  roundNumber: number;
  reason: RoundEndReason;
  triggerPlayerId: string;
  scores: PlayerRoundScore[];
}

export interface ActionRecord {
  id: number;
  round: number;
  playerId: string;
  playerName: string;
  kind: 'show' | 'scout' | 'scout_and_show_scout' | 'scout_and_show_show' | 'flip_hand';
  description: string;
  values?: number[];
  comboType?: ComboType;
  scoutSide?: ScoutSide;
  scoutedValue?: number;
  targetOwnerId?: string;
}

export interface GameConfig {
  mode: GameMode;
  players: PlayerConfig[];
  aiDifficulty: AIDifficulty;
}

export interface GameState {
  config: GameConfig;
  isTwoPlayer: boolean;
  roundNumber: number;
  totalRounds: number;
  /** Reserved second-half deck for 2-player round 2 */
  reservedDeck: CardInstance[];
  /** Number of scout chips in the central pool (used in 2-player mode) */
  centerScoutChips: number;
  /** Index of player who started the current round */
  roundStarterIndex: number;
  /** Index of player whose turn it is (or who is choosing flip in flip_decision) */
  currentPlayerIndex: number;
  players: PlayerState[];
  activePlay: ActivePlay | null;
  phase: GamePhase;
  /** True when a player has scouted as part of Scout & Show and must now Show */
  isScoutAndShowInProgress: boolean;
  /** Tracks how many consecutive scouts occurred this turn in 2-player mode */
  consecutiveScoutCount: number;
  /** In local mode, true when waiting for the next human player to tap Ready */
  pendingHandoff: boolean;
  handoffReason: 'flip' | 'turn' | null;
  roundHistory: RoundSummaryData[];
  lastRoundSummary: RoundSummaryData | null;
  actionLog: ActionRecord[];
  nextActionId: number;
  /** IDs of winners when phase === 'game_end' (can be >1 for ties) */
  winnerIds: string[];
  /** Increments on each state-mutating card action for animation keys */
  moveCounter: number;
}

export interface ShowMove {
  startIndex: number;
  endIndex: number;
  combo: ComboInfo;
}

export interface ScoutMove {
  side: ScoutSide;
  flipped: boolean;
  insertIndex: number;
}

export interface ScoutAndShowOption {
  scout: ScoutMove;
  validShows: ShowMove[];
}

export interface GameSettings {
  sfxEnabled: boolean;
  sfxVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
  showHints: boolean;
  animationSpeed: 'normal' | 'fast';
  highContrastBadges: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  sfxEnabled: true,
  sfxVolume: 0.65,
  musicEnabled: false,
  musicVolume: 0.25,
  showHints: true,
  animationSpeed: 'normal',
  highContrastBadges: false,
};

export const AI_PERSONAS: Array<{
  name: string;
  color: string;
  avatarIcon: string;
}> = [
  { name: 'Clara', color: '#C84B3E', avatarIcon: 'tent' },
  { name: 'Mateo', color: '#2B7A78', avatarIcon: 'sparkles' },
  { name: 'Sora', color: '#D49A2A', avatarIcon: 'star' },
  { name: 'Theo', color: '#5E4B9A', avatarIcon: 'crown' },
];

export const PLAYER_COLORS = [
  '#D49A2A',
  '#C84B3E',
  '#2B7A78',
  '#5E4B9A',
  '#4A8B4F',
];

export const PLAYER_AVATAR_ICONS = ['star', 'tent', 'sparkles', 'crown', 'flame'];

export function getActiveValue(card: CardInstance): number {
  return card.flipped ? card.values[1] : card.values[0];
}

export function getInactiveValue(card: CardInstance): number {
  return card.flipped ? card.values[0] : card.values[1];
}

export function flipCard(card: CardInstance): CardInstance {
  return { ...card, flipped: !card.flipped };
}

export function flipEntireHand(hand: CardInstance[]): CardInstance[] {
  return [...hand].reverse().map((card) => ({ ...card, flipped: !card.flipped }));
}
