import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  Play,
  Settings,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameMode, GameSettings } from '../../game/types';
import { ScoutCard } from '../cards/ScoutCard';
import { WoodTable } from '../table/WoodTable';

interface MainMenuProps {
  settings: GameSettings;
  onQuickPlay: (mode?: GameMode) => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
}

const SHOWCASE_CARDS = [
  { id: 'sc-1', values: [1, 2] as [number, number], flipped: false, rot: -16, y: 18 },
  { id: 'sc-2', values: [4, 7] as [number, number], flipped: false, rot: -8, y: 6 },
  { id: 'sc-3', values: [5, 9] as [number, number], flipped: false, rot: 0, y: 0 },
  { id: 'sc-4', values: [6, 3] as [number, number], flipped: false, rot: 8, y: 6 },
  { id: 'sc-5', values: [10, 8] as [number, number], flipped: false, rot: 16, y: 18 },
];

export const MainMenu: React.FC<MainMenuProps> = ({
  settings,
  onQuickPlay,
  onOpenRules,
  onOpenSettings,
  onToggleSound,
}) => {
  return (
    <WoodTable>
      {/* Top corner minimal utility bar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-5 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24160e]/75 border border-[#dfb55e]/28 text-[11px] font-bold uppercase tracking-[0.18em] text-[#e6c989]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#dfb55e]" />
          Tabletop Edition
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#24160e]/75 hover:bg-[#382316] border border-[#dfb55e]/28 text-xs font-semibold text-[#f1dfb8] transition-colors cursor-pointer"
          aria-label="Toggle sound"
        >
          {settings.sfxEnabled ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#dfb55e]" />
              <span className="hidden sm:inline">Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#a98b68]" />
              <span className="hidden sm:inline">Muted</span>
            </>
          )}
        </button>
      </header>

      {/* Center hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-10">
        {/* Fanned original-style Scout cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="relative flex items-center justify-center -space-x-6 sm:-space-x-4 mb-7 sm:mb-9 pt-2"
        >
          {SHOWCASE_CARDS.map((card, i) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              animate={{ opacity: 1, y: card.y, rotate: card.rot }}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 20,
                delay: 0.08 + i * 0.06,
              }}
              whileHover={{ y: card.y - 16, scale: 1.06, zIndex: 20 }}
              style={{ zIndex: i === 2 ? 10 : i === 1 || i === 3 ? 6 : 2 }}
              className="relative"
            >
              <ScoutCard
                card={{ id: card.id, values: card.values, flipped: card.flipped }}
                size="md"
                highContrast={settings.highContrastBadges}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center max-w-xl"
        >
          <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.34em] text-[#dfb55e]">
            Oink Games Classic • 2–5 Players
          </p>
          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-extrabold tracking-tight text-[#fdf4e3] drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)] leading-[0.95] mt-2">
            SCOUT
          </h1>
          <p className="text-sm sm:text-base text-[#dec6a2] mt-3 max-w-md mx-auto leading-relaxed">
            No rearranging allowed. Recruit from rival shows, time your flips, and steal the spotlight around the table.
          </p>
        </motion.div>

        {/* Primary & Secondary menu actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          className="mt-8 w-full max-w-sm flex flex-col gap-3"
        >
          <button
            type="button"
            onClick={() => onQuickPlay()}
            className="gold-button w-full py-3.5 px-6 rounded-2xl text-base font-extrabold inline-flex items-center justify-center gap-2.5 cursor-pointer transition-transform hover:scale-[1.015]"
          >
            <Play className="w-5 h-5 fill-current" />
            Play Game
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onQuickPlay('ai')}
              className="py-3 px-3 rounded-2xl walnut-panel hover:brightness-110 text-[#f7ebd4] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Bot className="w-4 h-4 text-[#dfb55e]" />
              vs. AI
            </button>

            <button
              type="button"
              onClick={() => onQuickPlay('local')}
              className="py-3 px-3 rounded-2xl walnut-panel hover:brightness-110 text-[#f7ebd4] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Users className="w-4 h-4 text-[#dfb55e]" />
              Local Pass
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenRules}
              className="py-2.5 px-3 rounded-xl bg-[#24160e]/72 hover:bg-[#382316] border border-[#a87c49]/30 text-[#e7d0aa] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Game Rules
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="py-2.5 px-3 rounded-xl bg-[#24160e]/72 hover:bg-[#382316] border border-[#a87c49]/30 text-[#e7d0aa] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </div>
        </motion.div>
      </main>

      <footer className="pb-5 text-center text-[11px] text-[#baa07c]/75 px-4">
        Official Scout rules by Kei Kajino (Oink Games) • Unofficial fan digital tabletop adaptation
      </footer>
    </WoodTable>
  );
};
