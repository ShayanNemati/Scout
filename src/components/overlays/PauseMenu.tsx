import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Home,
  Music,
  Play,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameSettings } from '../../game/types';

interface PauseMenuProps {
  settings: GameSettings;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onResume: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
  onReturnToMenu: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  settings,
  onUpdateSettings,
  onResume,
  onOpenRules,
  onOpenSettings,
  onRestart,
  onReturnToMenu,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120a05]/72 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 14 }}
        className="w-full max-w-sm rounded-3xl walnut-panel p-6 sm:p-7 text-center"
      >
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#dfb55e] font-bold">
          Game Paused
        </p>
        <h2 className="font-display text-3xl text-[#fbf1df] mt-1">Table Menu</h2>

        {/* Quick audio toggles */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
            className={[
              'flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer',
              settings.sfxEnabled
                ? 'bg-[#4f3320] border-[#dfb55e]/55 text-[#f9ebd0]'
                : 'bg-[#22150d] border-[#6b4d34]/35 text-[#9c8267]',
            ].join(' ')}
          >
            {settings.sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            SFX {settings.sfxEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
            className={[
              'flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer',
              settings.musicEnabled
                ? 'bg-[#4f3320] border-[#dfb55e]/55 text-[#f9ebd0]'
                : 'bg-[#22150d] border-[#6b4d34]/35 text-[#9c8267]',
            ].join(' ')}
          >
            <Music className="w-4 h-4" />
            Music {settings.musicEnabled ? 'On' : 'Off'}
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="gold-button w-full py-3 rounded-2xl text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Resume Game
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            className="w-full py-2.5 rounded-2xl bg-[#382316] hover:bg-[#4b301f] text-[#f5e4c3] text-sm font-semibold border border-[#a57846]/35 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Official Rules
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full py-2.5 rounded-2xl bg-[#382316] hover:bg-[#4b301f] text-[#f5e4c3] text-sm font-semibold border border-[#a57846]/35 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 rounded-2xl bg-[#382316] hover:bg-[#4b301f] text-[#f5e4c3] text-sm font-semibold border border-[#a57846]/35 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Game
          </button>

          <button
            type="button"
            onClick={onReturnToMenu}
            className="w-full py-2.5 rounded-2xl bg-transparent hover:bg-[#4b231b]/50 text-[#e4a699] text-sm font-semibold border border-[#b35342]/35 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Home className="w-4 h-4" />
            Return to Main Menu
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
