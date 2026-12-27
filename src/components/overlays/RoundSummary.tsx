import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, ShieldCheck } from 'lucide-react';
import type { RoundSummaryData } from '../../game/types';

interface RoundSummaryProps {
  summary: RoundSummaryData;
  totalRounds: number;
  isTwoPlayer: boolean;
  onContinue: () => void;
}

export const RoundSummary: React.FC<RoundSummaryProps> = ({
  summary,
  totalRounds,
  isTwoPlayer,
  onContinue,
}) => {
  const triggerPlayer = summary.scores.find((s) => s.playerId === summary.triggerPlayerId);
  const sorted = [...summary.scores].sort((a, b) => b.roundScore - a.roundScore);
  const isFinalRound = summary.roundNumber >= totalRounds;

  const reasonText =
    summary.reason === 'empty_hand'
      ? `${triggerPlayer?.playerName ?? 'A player'} emptied their hand!`
      : summary.reason === 'full_circle'
      ? `Nobody beat ${triggerPlayer?.playerName ?? 'the leader'}'s play — no hand penalty!`
      : `${triggerPlayer?.playerName ?? 'A player'} ran out of Scout chips and couldn't Show.`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120a05]/78 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="w-full max-w-2xl rounded-3xl parchment-panel p-6 sm:p-8 max-h-[90dvh] overflow-y-auto scout-scroll"
      >
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3f2718] text-[#f5dfaf] text-[11px] font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-[#dfb55e]" />
            Round {summary.roundNumber} Complete
          </span>
          <h2 className="font-display text-3xl sm:text-4xl text-[#2a1a10] mt-2">
            Round Breakdown
          </h2>
          <p className="text-sm text-[#6b4d32] mt-1">{reasonText}</p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#bfa174]/55 bg-[#fffbf2]/75">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#e8d7b6]/80 text-[#4a311b] text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3 sm:px-4 font-extrabold">Player</th>
                <th className="py-2.5 px-2 text-center font-extrabold">Captured</th>
                <th className="py-2.5 px-2 text-center font-extrabold">
                  {isTwoPlayer ? 'Chips Left' : 'Chips'}
                </th>
                <th className="py-2.5 px-2 text-center font-extrabold">Hand</th>
                <th className="py-2.5 px-2.5 text-center font-extrabold">Round</th>
                <th className="py-2.5 px-3 sm:px-4 text-right font-extrabold">Total</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row, idx) => (
                <tr
                  key={row.playerId}
                  className={[
                    'border-t border-[#d8c19a]/60',
                    idx === 0 ? 'bg-[#f4e4bd]/45' : '',
                  ].join(' ')}
                >
                  <td className="py-3 px-3 sm:px-4 font-bold text-[#2a1a10] whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>{row.playerName}</span>
                      {row.exemptFromHandPenalty && (
                        <span
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#2e7d53]/15 text-[#1f623e] text-[10px] font-bold"
                          title="Exempt from hand penalty (unbeaten play went full circle)"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          Exempt
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums font-semibold text-[#2a6d43]">
                    +{row.capturedPoints}
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums font-semibold text-[#9e6e1d]">
                    +{row.chipPoints}
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums font-semibold text-[#a63a2d]">
                    {row.exemptFromHandPenalty
                      ? `0 (${row.handCount})`
                      : row.handPenalty === 0
                      ? '0'
                      : row.handPenalty}
                  </td>
                  <td
                    className={`py-3 px-2.5 text-center tabular-nums font-extrabold ${
                      row.roundScore >= 0 ? 'text-[#25633b]' : 'text-[#a63a2d]'
                    }`}
                  >
                    {row.roundScore > 0 ? `+${row.roundScore}` : row.roundScore}
                  </td>
                  <td className="py-3 px-3 sm:px-4 text-right tabular-nums font-extrabold text-[#2a1a10]">
                    {row.cumulativeScore}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-[#7a5b3e] text-center mt-3">
          {isTwoPlayer
            ? 'Unspent Scout chips score +1 each. Unused cards in hand score -1 each.'
            : 'Unused Scout & Show tokens are worth 0 points. Each captured card & Scout chip scores +1.'}
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="gold-button mt-6 w-full py-3.5 px-6 rounded-2xl text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {isFinalRound ? 'View Final Results' : `Start Round ${summary.roundNumber + 1}`}
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </motion.div>
  );
};
