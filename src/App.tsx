import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { soundEngine } from './audio/soundEngine';
import { createInitialGameState } from './game/engine';
import type { GameConfig, GameMode, GameSettings, GameState } from './game/types';
import {
  loadSettings,
  loadSetupPreferences,
  saveSettings,
  saveSetupPreferences,
  type SavedSetupPreferences,
} from './storage/persistence';
import { RulesModal } from './components/overlays/RulesModal';
import { SettingsModal } from './components/overlays/SettingsModal';
import { GameScreen } from './components/screens/GameScreen';
import { GameSetup } from './components/screens/GameSetup';
import { MainMenu } from './components/screens/MainMenu';

type AppRoute = 'menu' | 'setup' | 'game';

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>('menu');
  const [forcedMode, setForcedMode] = useState<GameMode | undefined>(undefined);
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [setupPrefs, setSetupPrefs] = useState<SavedSetupPreferences>(() =>
    loadSetupPreferences()
  );
  const [lastConfig, setLastConfig] = useState<GameConfig | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Sync audio engine with settings & persist to localStorage
  useEffect(() => {
    soundEngine.configure({
      sfxEnabled: settings.sfxEnabled,
      sfxVolume: settings.sfxVolume,
      musicEnabled: settings.musicEnabled,
      musicVolume: settings.musicVolume,
    });
    saveSettings(settings);
  }, [settings]);

  const handleUpdateSettings = (partial: Partial<GameSettings>) => {
    soundEngine.unlock();
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleQuickPlay = (mode?: GameMode) => {
    soundEngine.unlock();
    soundEngine.playSelect();
    setForcedMode(mode);
    setRoute('setup');
  };

  const handleStartGame = (config: GameConfig, savedPrefs: SavedSetupPreferences) => {
    soundEngine.unlock();
    soundEngine.playDeal(6);
    setSetupPrefs(savedPrefs);
    saveSetupPreferences(savedPrefs);
    setLastConfig(config);
    setGameState(createInitialGameState(config));
    setRoute('game');
  };

  const handleRestartGame = () => {
    if (!lastConfig) return;
    soundEngine.playDeal(6);
    setGameState(createInitialGameState(lastConfig));
  };

  const handleReturnToMenu = () => {
    soundEngine.playSelect();
    setRoute('menu');
    setGameState(null);
  };

  return (
    <>
      {route === 'menu' && (
        <MainMenu
          settings={settings}
          onQuickPlay={handleQuickPlay}
          onOpenRules={() => setShowRules(true)}
          onOpenSettings={() => setShowSettings(true)}
          onToggleSound={() =>
            handleUpdateSettings({ sfxEnabled: !settings.sfxEnabled })
          }
        />
      )}

      {route === 'setup' && (
        <GameSetup
          initialPrefs={setupPrefs}
          forcedMode={forcedMode}
          onStart={handleStartGame}
          onBack={() => {
            soundEngine.playSelect();
            setRoute('menu');
          }}
        />
      )}

      {route === 'game' && gameState && (
        <GameScreen
          state={gameState}
          settings={settings}
          onStateChange={setGameState}
          onUpdateSettings={handleUpdateSettings}
          onOpenRules={() => setShowRules(true)}
          onOpenSettings={() => setShowSettings(true)}
          onRestart={handleRestartGame}
          onReturnToMenu={handleReturnToMenu}
        />
      )}

      <AnimatePresence>
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <SettingsModal
            settings={settings}
            onUpdate={handleUpdateSettings}
            onClose={() => setShowSettings(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default App;
