import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bot,
  Info,
  Play,
  Users,
} from 'lucide-react';
import {
  AI_PERSONAS,
  PLAYER_AVATAR_ICONS,
  PLAYER_COLORS,
  type AIDifficulty,
  type GameConfig,
  type GameMode,
  type PlayerConfig,
} from '../../game/types';
import { getCardsPerPlayer } from '../../game/deck';
import type { SavedSetupPreferences } from '../../storage/persistence';
import { WoodTable } from '../table/WoodTable';
import { renderAvatarIcon } from '../table/OpponentSeat';

interface GameSetupProps {
  initialPrefs: SavedSetupPreferences;
  forcedMode?: GameMode;
  onStart: (config: GameConfig, savedPrefs: SavedSetupPreferences) => void;
  onBack: () => void;
}

const DIFFICULTY_INFO: Record<AIDifficulty, { title: string; desc: string }> = {
  easy: {
    title: 'Easy',
    desc: 'Relaxed play with basic legal moves and occasional mistakes.',
  },
  medium: {
    title: 'Medium',
    desc: 'Evaluates combos, saves useful cards, and scouts smartly.',
  },
  hard: {
    title: 'Hard',
    desc: 'Strategic tempo control, Scout & Show timing, and endgame awareness.',
  },
};

export const GameSetup: React.FC<GameSetupProps> = ({
  initialPrefs,
  forcedMode,
  onStart,
  onBack,
}) => {
  const [mode, setMode] = useState<GameMode>(forcedMode ?? initialPrefs.mode);
  const [playerCount, setPlayerCount] = useState<number>(initialPrefs.playerCount);
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>(
    initialPrefs.aiDifficulty
  );
  const [playerNames, setPlayerNames] = useState<string[]>([
    ...initialPrefs.playerNames,
  ]);

  const cardsEach = getCardsPerPlayer(playerCount);
  const deckNote =
    playerCount === 2
      ? '44 cards (9/10 removed) • two 22-card rounds • 3 Scout chips each, no S&S'
      : playerCount === 3
      ? '36 cards (all 10s removed) • 12 cards each • 3 rounds'
      : playerCount === 4
      ? '44 cards (9/10 removed) • 11 cards each • 4 rounds'
      : 'Full 45-card deck • 9 cards each • 5 rounds';

  const handleNameChange = (idx: number, val: string) => {
    setPlayerNames((prev) => {
      const next = [...prev];
      next[idx] = val.slice(0, 18);
      return next;
    });
  };

  const handleStart = () => {
    const players: PlayerConfig[] = [];
    for (let i = 0; i < playerCount; i++) {
      if (mode === 'ai' && i > 0) {
        const persona = AI_PERSONAS[(i - 1) % AI_PERSONAS.length];
        players.push({
          id: `player-${i + 1}`,
          name: persona.name,
          isAI: true,
          difficulty: aiDifficulty,
          color: persona.color,
          avatarIcon: persona.avatarIcon,
        });
      } else {
        players.push({
          id: `player-${i + 1}`,
          name: playerNames[i]?.trim() || `Player ${i + 1}`,
          isAI: false,
          difficulty: aiDifficulty,
          color: PLAYER_COLORS[i % PLAYER_COLORS.length],
          avatarIcon: PLAYER_AVATAR_ICONS[i % PLAYER_AVATAR_ICONS.length],
        });
      }
    }

    onStart(
      { mode, players, aiDifficulty },
      { mode, playerCount, aiDifficulty, playerNames }
    );
  };

  return (
    <WoodTable>
      <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-5">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl rounded-3xl walnut-panel p-5 sm:p-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25170e] hover:bg-[#382316] text-[#ead4ae] text-xs font-bold border border-[#a57846]/30 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#dfb55e] font-bold">
                New Match
              </p>
              <h1 className="font-display text-2xl sm:text-3xl text-[#fdf3e1]">
                Set Up Table
              </h1>
            </div>
          </div>

          <div className="space-y-4">
            {/* Mode selector */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-extrabold text-[#d8ba8a] mb-2">
                Game Mode
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('ai')}
                  className={[
                    'p-3.5 rounded-2xl border text-left transition-all cursor-pointer',
                    mode === 'ai'
                      ? 'bg-[#4f321f] border-[#dfb55e] shadow-md'
                      : 'bg-[#22150d]/80 border-[#8c643c]/30 hover:border-[#c99b52]/55',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-2 font-bold text-[#fbf1df] text-sm">
                    <Bot className="w-4 h-4 text-[#dfb55e]" />
                    Play Against AI
                  </div>
                  <p className="text-[11px] text-[#cbb08a] mt-1">
                    Solo challenge against strategic AI opponents.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('local')}
                  className={[
                    'p-3.5 rounded-2xl border text-left transition-all cursor-pointer',
                    mode === 'local'
                      ? 'bg-[#4f321f] border-[#dfb55e] shadow-md'
                      : 'bg-[#22150d]/80 border-[#8c643c]/30 hover:border-[#c99b52]/55',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-2 font-bold text-[#fbf1df] text-sm">
                    <Users className="w-4 h-4 text-[#dfb55e]" />
                    Local Multiplayer
                  </div>
                  <p className="text-[11px] text-[#cbb08a] mt-1">
                    Pass-and-play with privacy handoffs on one device.
                  </p>
                </button>
              </div>
            </div>

            {/* Player count */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] uppercase tracking-wider font-extrabold text-[#d8ba8a]">
                  Total Players
                </label>
                <span className="text-xs font-semibold text-[#e6c675] tabular-nums">
                  {cardsEach} cards / player
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[2, 3, 4, 5].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setPlayerCount(count)}
                    className={[
                      'py-2.5 rounded-xl text-sm font-extrabold border transition-all cursor-pointer tabular-nums',
                      playerCount === count
                        ? 'gold-button border-transparent'
                        : 'bg-[#24160e] border-[#8c643c]/35 text-[#e6d0ac] hover:bg-[#382316]',
                    ].join(' ')}
                  >
                    {count}P
                  </button>
                ))}
              </div>
              <p className="mt-2 inline-flex items-start gap-1.5 text-[11px] text-[#cbb08a]">
                <Info className="w-3.5 h-3.5 text-[#dfb55e] shrink-0 mt-0.5" />
                <span>{deckNote}</span>
              </p>
            </div>

            {/* AI difficulty (only when vs AI) */}
            {mode === 'ai' && (
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-extrabold text-[#d8ba8a] mb-2">
                  AI Difficulty
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['easy', 'medium', 'hard'] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setAiDifficulty(diff)}
                      className={[
                        'py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer',
                        aiDifficulty === diff
                          ? 'bg-[#5a3922] border-[#dfb55e] text-[#fff2d4] shadow-sm'
                          : 'bg-[#24160e] border-[#8c643c]/30 text-[#d4ba92] hover:bg-[#352115]',
                      ].join(' ')}
                    >
                      {DIFFICULTY_INFO[diff].title}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#cbb08a] mt-1.5">
                  {DIFFICULTY_INFO[aiDifficulty].desc}
                </p>
              </div>
            )}

            {/* Player roster / name inputs */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-extrabold text-[#d8ba8a] mb-2">
                {mode === 'ai' ? 'Table Roster' : 'Player Names'}
              </label>
              <div className="space-y-2">
                {Array.from({ length: playerCount }).map((_, idx) => {
                  const isAI = mode === 'ai' && idx > 0;
                  const persona = AI_PERSONAS[(idx - 1) % AI_PERSONAS.length];
                  const color = isAI
                    ? persona.color
                    : PLAYER_COLORS[idx % PLAYER_COLORS.length];
                  const icon = isAI
                    ? persona.avatarIcon
                    : PLAYER_AVATAR_ICONS[idx % PLAYER_AVATAR_ICONS.length];

                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#22150d]/85 border border-[#8e6740]/28"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 border border-[#f5e1b8]/60"
                        style={{ backgroundColor: color }}
                      >
                        {renderAvatarIcon(icon, 'w-3.5 h-3.5')}
                      </div>

                      {isAI ? (
                        <div className="flex-1 flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#f5e6c8]">
                            {persona.name}
                          </span>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#3f2818] text-[#e5be6a]">
                            {aiDifficulty} AI
                          </span>
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={playerNames[idx] ?? ''}
                          onChange={(e) => handleNameChange(idx, e.target.value)}
                          placeholder={`Player ${idx + 1}`}
                          className="flex-1 bg-transparent text-sm font-semibold text-[#fdf2dd] placeholder-[#9c8264] focus:outline-none border-b border-transparent focus:border-[#dfb55e]/60 py-0.5"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="gold-button mt-5 w-full py-3 px-6 rounded-2xl text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.01]"
          >
            <Play className="w-5 h-5 fill-current" />
            Deal First Round
          </button>
        </motion.div>
      </div>
    </WoodTable>
  );
};
