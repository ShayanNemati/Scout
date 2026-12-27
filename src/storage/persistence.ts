import {
  DEFAULT_SETTINGS,
  type AIDifficulty,
  type GameMode,
  type GameSettings,
} from '../game/types';

const SETTINGS_KEY = 'scout_tabletop_settings_v1';
const SETUP_KEY = 'scout_tabletop_setup_v1';

export interface SavedSetupPreferences {
  mode: GameMode;
  playerCount: number;
  aiDifficulty: AIDifficulty;
  playerNames: string[];
}

const DEFAULT_SETUP: SavedSetupPreferences = {
  mode: 'ai',
  playerCount: 4,
  aiDifficulty: 'medium',
  playerNames: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5'],
};

export function loadSettings(): GameSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSetupPreferences(): SavedSetupPreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_SETUP };
  try {
    const raw = window.localStorage.getItem(SETUP_KEY);
    if (!raw) return { ...DEFAULT_SETUP };
    const parsed = JSON.parse(raw) as Partial<SavedSetupPreferences>;
    return {
      mode: parsed.mode === 'local' ? 'local' : 'ai',
      playerCount:
        typeof parsed.playerCount === 'number'
          ? Math.max(2, Math.min(5, parsed.playerCount))
          : DEFAULT_SETUP.playerCount,
      aiDifficulty:
        parsed.aiDifficulty === 'easy' ||
        parsed.aiDifficulty === 'medium' ||
        parsed.aiDifficulty === 'hard'
          ? parsed.aiDifficulty
          : DEFAULT_SETUP.aiDifficulty,
      playerNames:
        Array.isArray(parsed.playerNames) && parsed.playerNames.length >= 5
          ? parsed.playerNames.slice(0, 5)
          : [...DEFAULT_SETUP.playerNames],
    };
  } catch {
    return { ...DEFAULT_SETUP };
  }
}

export function saveSetupPreferences(prefs: SavedSetupPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETUP_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}
