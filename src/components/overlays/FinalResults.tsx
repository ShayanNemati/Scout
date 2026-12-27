import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Home, RotateCcw, Trophy } from 'lucide-react';
import type { GameState } from '../../game/types';
import { renderAvatarIcon } from '../table/OpponentSeat';

interface FinalResultsProps {
  state: GameState;
  onRestart: () => void;
  onReturnToMenu: () => void;
}

export const FinalResults: React.FC<FinalResultsProps> = ({
  state,
  onRestart,
  onReturnToMenu,
}) => {
  const ranked = [...state.players].sort((a, b) => b.totalScore - a.totalScore);
  const winners = ranked.filter((p) => state.winnerIds.includes(p.id));
  const isTie = winners.length > 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120a05]/82 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className="w-full max-w-2xl rounded-3xl parchment-panel p-6 sm:p-8 max-h-[92dvh] overflow-y-auto scout-scroll"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
            className="w-16 h-16 mx-auto rounded-full bg-gradient-to-b from-[#efd07e] to-[#c69131] flex items-center justify-center shadow-lg border-2 border-[#fff4d4]"
          >
            <Trophy className="w-8 h-8 text-[#2a1a0d]" />
          </motion.div>

          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#8a602d] mt-3">
            Final Standings • {state.totalRounds} Rounds
          </p>

          <h2 className="font-display text-3xl sm:text-5xl text-[#2a1a10] mt-1">
            {isTie
              ? `Shared Victory!`
              : `${winners[0]?.name} Wins!`}
          </h2>
          {isTie && (
            <p className="text-sm text-[#6d4e31] mt-1">
              {winners.map((w) => w.name).join(' & ')} tied — share the taste of victory!
            </p>
          )}
        </div>

        {/* Full leaderboard with per-round scores */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#bfa174]/55 bg-[#fffbf2]/80">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#e8d7b6]/80 text-[#4a311b] text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-extrabold">#</th>
                <th className="py-2.5 px-3 font-extrabold">Player</th>
                {state.roundHistory.map((r) => (
                  <th key={r.roundNumber} className="py-2.5 px-2 text-center font-extrabold">
                    R{r.roundNumber}
                  </th>
                ))}
                <th className="py-2.5 px-3 text-right font-extrabold">Total</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((player, idx) => {
                const isWinner = state.winnerIds.includes(player.id);
                return (
                  <tr
                    key={player.id}
                    className={[
                      'border-t border-[#d8c19a]/60',
                      isWinner ? 'bg-[#f4df9e]/45' : '',
                    ].join(' ')}
                  >
                    <td className="py-3 px-3 font-extrabold text-[#6c4c2d] tabular-nums">
                      {isWinner ? (
                        <Crown className="w-4 h-4 text-[#b88121] fill-[#dfb55e]" />
                      ) : (
                        idx + 1
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: player.color }}
                        >
                          {renderAvatarIcon(player.avatarIcon, 'w-3 h-3')}
                        </span>
                        <span className="font-bold text-[#2a1a10]">{player.name}</span>
                        {player.isAI && (
                          <span className="text-[10px] uppercase tracking-wider text-[#8a6a4a] font-semibold">
                            {player.difficulty}
                          </span>
                        )}
                      </div>
                    </td>
                    {state.roundHistory.map((round) => {
                      const row = round.scores.find((s) => s.playerId === player.id);
                      const val = row?.roundScore ?? 0;
                      return (
                        <td
                          key={round.roundNumber}
                          className={`py-3 px-2 text-center tabular-nums font-semibold ${
                            val >= 0 ? 'text-[#28663f]' : 'text-[#a63a2d]'
                          }`}
                        >
                          {val > 0 ? `+${val}` : val}
                        </td>
                      );
                    })}
                    <td className="py-3 px-3 text-right tabular-nums text-base font-extrabold text-[#2a1a10]">
                      {player.totalScore}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="gold-button flex-1 py-3.5 px-5 rounded-2xl text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onReturnToMenu}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-[#3c2516] hover:bg-[#4e311d] text-[#f7ecd6] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Home className="w-4 h-4" />
            Main Menu
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
