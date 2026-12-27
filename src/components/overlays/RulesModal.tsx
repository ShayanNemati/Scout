import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Sparkles, X } from 'lucide-react';
import { ScoutCard } from '../cards/ScoutCard';

interface RulesModalProps {
  onClose: () => void;
}

const DEMO_CARDS = {
  c1: { id: 'd1', values: [3, 9] as [number, number], flipped: false },
  c2: { id: 'd2', values: [4, 7] as [number, number], flipped: false },
  c3: { id: 'd3', values: [5, 8] as [number, number], flipped: false },
  s1: { id: 's1', values: [2, 6] as [number, number], flipped: false },
  s2: { id: 's2', values: [2, 10] as [number, number], flipped: false },
  s3: { id: 's3', values: [2, 4] as [number, number], flipped: false },
};

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'rules' | 'tutorial'>('rules');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#120a05]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 18 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl parchment-panel p-5 sm:p-7 max-h-[90dvh] flex flex-col"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8a602d]">
              <BookOpen className="w-3.5 h-3.5" />
              Official Oink Games Rules
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-[#2a1a10]">
              How to Play Scout
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#e4d2b0] hover:bg-[#d8c196] text-[#2a1a10] flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close rules"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b border-[#cfb38a]/60 pb-2.5">
          <button
            type="button"
            onClick={() => setTab('rules')}
            className={[
              'px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer',
              tab === 'rules'
                ? 'bg-[#3d2516] text-[#f7ebd4]'
                : 'bg-[#e9d8b8] text-[#593c23] hover:bg-[#dfcba6]',
            ].join(' ')}
          >
            Full Rules
          </button>
          <button
            type="button"
            onClick={() => setTab('tutorial')}
            className={[
              'px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5',
              tab === 'tutorial'
                ? 'bg-[#3d2516] text-[#f7ebd4]'
                : 'bg-[#e9d8b8] text-[#593c23] hover:bg-[#dfcba6]',
            ].join(' ')}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#dfb55e]" />
            Quick Tutorial
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scout-scroll pr-1 space-y-5 text-sm text-[#3c2716] leading-relaxed">
          {tab === 'rules' ? (
            <>
              <section className="rounded-2xl bg-[#fffbf2]/80 border border-[#d6be98]/60 p-4">
                <h3 className="font-display text-lg text-[#2a1a10] mb-1.5">
                  1. Dual-Value Cards &amp; Locked Hand
                </h3>
                <p>
                  Scout uses <strong>45 unique dual-value cards</strong> covering every pair from 1 to 10.
                  Deck setup by player count:
                </p>
                <ul className="list-disc pl-5 mt-1.5 space-y-0.5 text-[13px]">
                  <li><strong>5 players:</strong> All 45 cards (9 each, 5 rounds)</li>
                  <li><strong>4 players:</strong> Remove the 9/10 card — 44 cards (11 each, 4 rounds)</li>
                  <li><strong>3 players:</strong> Remove all cards with a 10 — 36 cards (12 each, 3 rounds)</li>
                  <li><strong>2 players:</strong> Remove 9/10 — 44 cards split into two 22-card halves (2 rounds)</li>
                </ul>
                <p className="mt-2">
                  <strong>Crucial Rule:</strong> You may <strong>never rearrange</strong> your cards! At the
                  start of each round, you may flip your <em>entire hand</em> upside down (180°) once to
                  use the bottom numbers instead.
                </p>
              </section>

              <section className="rounded-2xl bg-[#fffbf2]/80 border border-[#d6be98]/60 p-4">
                <h3 className="font-display text-lg text-[#2a1a10] mb-2">
                  2. Show (Play a Stronger Combo)
                </h3>
                <p>
                  Select <strong>adjacent cards</strong> from your hand that form either:
                </p>
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[13px]">
                  <li>A <strong>single card</strong> (any value)</li>
                  <li>A <strong>Set</strong>: 2 or more cards with the same number (e.g. 2–2–2)</li>
                  <li>A <strong>Run</strong>: 2 or more consecutive numbers, ascending or descending (e.g. 3–4–5 or 7–6)</li>
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-4 py-3 px-2 rounded-xl bg-[#f1e4c9]/70">
                  <div className="flex flex-col items-center">
                    <div className="flex gap-1">
                      <ScoutCard card={DEMO_CARDS.c1} size="xs" />
                      <ScoutCard card={DEMO_CARDS.c2} size="xs" />
                      <ScoutCard card={DEMO_CARDS.c3} size="xs" />
                    </div>
                    <span className="text-[11px] font-bold mt-1 text-[#5e3f24]">Run 3–4–5</span>
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9d6721]">
                      Loses to
                    </span>
                    <ArrowRight className="w-5 h-5 text-[#9d6721]" />
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="flex gap-1">
                      <ScoutCard card={DEMO_CARDS.s1} size="xs" />
                      <ScoutCard card={DEMO_CARDS.s2} size="xs" />
                      <ScoutCard card={DEMO_CARDS.s3} size="xs" />
                    </div>
                    <span className="text-[11px] font-bold mt-1 text-[#25633b]">Set 2–2–2</span>
                  </div>
                </div>

                <p className="mt-2.5 text-[13px]">
                  <strong>Comparison Hierarchy:</strong>
                  <br />1. <strong>More cards</strong> always beat fewer cards (any 3 cards beat any 2).
                  <br />2. Same length: <strong>Sets beat Runs</strong> (2–2–2 beats 7–8–9!).
                  <br />3. Same length &amp; type: <strong>Higher value wins</strong> (ties cannot beat).
                  <br />Beaten cards go face-down into your <strong>captured pile (+1 pt each)</strong>.
                </p>
              </section>

              <section className="rounded-2xl bg-[#fffbf2]/80 border border-[#d6be98]/60 p-4">
                <h3 className="font-display text-lg text-[#2a1a10] mb-1.5">
                  3. Scout &amp; Scout &amp; Show
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-[13px]">
                  <li>
                    <strong>Scout (3–5 players):</strong> Take the <strong>leftmost or rightmost</strong> card
                    from the center play, flip it to either value, and insert it <strong>anywhere</strong> into
                    your hand (either end or between any two cards). The play&apos;s owner earns{' '}
                    <strong>+1 Scout chip</strong> from the supply.
                  </li>
                  <li>
                    <strong>Scout &amp; Show (3–5 players):</strong> Once per round, use your crimson{' '}
                    <strong>S&amp;S</strong> token to Scout a card and <em>immediately</em> Show a combo that
                    beats the remaining cards on the table. (Only allowed if a winning Show is possible;
                    unused token = 0 points.)
                  </li>
                  <li>
                    <strong>2-Player Variant:</strong> No S&amp;S token. Each player starts each round with{' '}
                    <strong>3 Scout chips</strong>. Scouting spends 1 of your own chips (opponent does not
                    gain it) and grants you <strong>consecutive turns</strong> until you Show or run out of
                    chips. Unspent chips score <strong>+1 pt each</strong>.
                  </li>
                </ul>
              </section>

              <section className="rounded-2xl bg-[#fffbf2]/80 border border-[#d6be98]/60 p-4">
                <h3 className="font-display text-lg text-[#2a1a10] mb-1.5">
                  4. Round Ending &amp; Scoring
                </h3>
                <p className="text-[13px]">
                  In 3–5 player games, a round ends when someone <strong>empties their hand</strong> or when
                  every other player scouts and the turn returns <strong>full circle</strong> to the active
                  play&apos;s owner. In 2-player games, a round ends when someone empties their hand or has
                  0 chips and cannot Show.
                </p>
                <p className="text-[13px] mt-1.5">
                  <strong>Score:</strong> <code>+1</code> per captured card, <code>+1</code> per Scout chip,
                  and <code>−1</code> per card left in hand (exempt if your unbeaten play went full circle!).
                  Highest total after all rounds wins — ties share the taste of victory!
                </p>
              </section>
            </>
          ) : (
            <div className="space-y-3.5">
              {[
                {
                  step: '1',
                  title: 'Check Both Sides First',
                  body: 'When a round starts, preview Flip Hand 180° to see which orientation gives you longer runs or matching sets before locking your hand.',
                },
                {
                  step: '2',
                  title: 'Select Adjacent Cards to Show',
                  body: 'Click cards sitting next to each other (or drag across them) to select a combo. Selected cards lift up with a gold outline when legal and red if invalid.',
                },
                {
                  step: '3',
                  title: 'Scout to Build Big Combos',
                  body: 'Stuck? Tap Scout, choose the Left or Right card on the table, optionally flip it upside down, and drop it into any + slot in your hand to bridge a killer run or set!',
                },
                {
                  step: '4',
                  title: 'Save Scout & Show for a Tempo Swing',
                  body: 'In 3–5 player games, your once-per-round S&S token lets you snag the exact missing card and immediately slam down a Show on the same turn.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex gap-3.5 rounded-2xl bg-[#fffbf2]/85 border border-[#d6be98]/60 p-4"
                >
                  <div className="w-8 h-8 rounded-full bg-[#3f2718] text-[#efd07e] font-extrabold flex items-center justify-center shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#2a1a10]">{item.title}</h4>
                    <p className="text-[13px] text-[#593c23] mt-0.5">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="gold-button mt-4 w-full py-3 rounded-2xl text-sm font-extrabold cursor-pointer"
        >
          Got It
        </button>
      </motion.div>
    </motion.div>
  );
};
