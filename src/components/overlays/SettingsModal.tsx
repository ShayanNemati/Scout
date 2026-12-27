import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Lightbulb, Music, Settings, Volume2, X, Zap } from 'lucide-react';
import type { GameSettings } from '../../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdate: (partial: Partial<GameSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdate,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120a05]/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl walnut-panel p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#dfb55e]">
              <Settings className="w-3.5 h-3.5" />
              Preferences
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-[#fbf1df]">
              Game Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#3a2517] hover:bg-[#4e3220] text-[#f5e3c2] flex items-center justify-center cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* SFX controls */}
          <div className="rounded-2xl bg-[#24160e]/80 border border-[#a57846]/25 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#f7ebd4]">
                <Volume2 className="w-4 h-4 text-[#dfb55e]" />
                Sound Effects
              </div>
              <ToggleSwitch
                checked={settings.sfxEnabled}
                onChange={(v) => onUpdate({ sfxEnabled: v })}
              />
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              disabled={!settings.sfxEnabled}
              onChange={(e) => onUpdate({ sfxVolume: parseFloat(e.target.value) })}
              className="w-full accent-[#dfb55e] disabled:opacity-40 cursor-pointer"
            />
          </div>

          {/* Music controls */}
          <div className="rounded-2xl bg-[#24160e]/80 border border-[#a57846]/25 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#f7ebd4]">
                <Music className="w-4 h-4 text-[#dfb55e]" />
                Ambient Tabletop Music
              </div>
              <ToggleSwitch
                checked={settings.musicEnabled}
                onChange={(v) => onUpdate({ musicEnabled: v })}
              />
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              disabled={!settings.musicEnabled}
              onChange={(e) => onUpdate({ musicVolume: parseFloat(e.target.value) })}
              className="w-full accent-[#dfb55e] disabled:opacity-40 cursor-pointer"
            />
          </div>

          {/* Hints */}
          <div className="flex items-center justify-between rounded-2xl bg-[#24160e]/80 border border-[#a57846]/25 p-3.5">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#dfb55e]" />
              <div>
                <div className="text-sm font-bold text-[#f7ebd4]">Contextual Hints</div>
                <div className="text-[11px] text-[#cbb08a]">
                  Show optional Hint button during your turn
                </div>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.showHints}
              onChange={(v) => onUpdate({ showHints: v })}
            />
          </div>

          {/* High contrast badges */}
          <div className="flex items-center justify-between rounded-2xl bg-[#24160e]/80 border border-[#a57846]/25 p-3.5">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#dfb55e]" />
              <div>
                <div className="text-sm font-bold text-[#f7ebd4]">High-Contrast Numbers</div>
                <div className="text-[11px] text-[#cbb08a]">
                  Crisp white badges with bold dark numerals
                </div>
              </div>
            </div>
            <ToggleSwitch
              checked={settings.highContrastBadges}
              onChange={(v) => onUpdate({ highContrastBadges: v })}
            />
          </div>

          {/* Animation speed */}
          <div className="flex items-center justify-between rounded-2xl bg-[#24160e]/80 border border-[#a57846]/25 p-3.5">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#dfb55e]" />
              <div>
                <div className="text-sm font-bold text-[#f7ebd4]">AI &amp; Turn Pace</div>
                <div className="text-[11px] text-[#cbb08a]">Adjust AI action delay timing</div>
              </div>
            </div>
            <div className="flex rounded-xl bg-[#180f09] p-0.5 border border-[#8e6740]/30">
              {(['normal', 'fast'] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => onUpdate({ animationSpeed: speed })}
                  className={[
                    'px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer',
                    settings.animationSpeed === speed
                      ? 'bg-[#dfb55e] text-[#23150b]'
                      : 'text-[#d2b891] hover:text-[#f8ebd2]',
                  ].join(' ')}
                >
                  {speed}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="gold-button mt-6 w-full py-3 rounded-2xl text-sm font-extrabold cursor-pointer"
        >
          Done
        </button>
      </motion.div>
    </motion.div>
  );
};

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (v: boolean) => void }> = ({
  checked,
  onChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={[
      'relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0',
      checked ? 'bg-[#dfb55e]' : 'bg-[#402a1c] border border-[#8d653d]/40',
    ].join(' ')}
  >
    <span
      className={[
        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[#fdf6e9] shadow transition-transform',
        checked ? 'translate-x-5' : 'translate-x-0',
      ].join(' ')}
    />
  </button>
);
