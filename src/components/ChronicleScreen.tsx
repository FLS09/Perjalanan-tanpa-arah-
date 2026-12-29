import React from 'react';
import { CrewId } from '../data/gameData';
import { GameState } from '../engine/state';
import { LocaleDict } from '../i18n/locales';

interface ChronicleScreenProps {
  t: LocaleDict;
  state: GameState;
  onPlayAgain: () => void;
}

export const ChronicleScreen: React.FC<ChronicleScreenProps> = ({ t, state, onPlayAgain }) => {
  const crewIds: CrewId[] = ['father', 'mother', 'teen', 'child', 'elder', 'pet'];
  const rescued = crewIds.filter(
    (id) => id === 'father' || (state.crew[id].status !== 'missing' && state.crew[id].deathCause !== 'evac_left'),
  );
  const leftBehind = crewIds.filter(
    (id) => state.crew[id].status === 'missing' || state.crew[id].deathCause === 'evac_left',
  );
  const quote = t.farewellQuotes[state.chronicleQuoteIndex % t.farewellQuotes.length];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/68 p-4">
      <div className="scroll-thin max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#e2dec8]/20 bg-[#101512]/95 p-6 text-[#e8e5d8] sm:p-8">
        <h1 className="font-display text-4xl font-bold tracking-tight text-[#eeebe0] sm:text-5xl">
          {t.chronicleTitle}
        </h1>
        <p className="mt-1 text-sm text-[#a3a799]">{t.chronicleSubtitle}</p>

        {/* Key stats */}
        <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#e2dec8]/14 py-4">
          <div>
            <div className="text-xs text-[#9ea395]">{t.totalDays}</div>
            <div className="font-display font-mono-num text-3xl font-bold text-[#e29d47]">{state.day}</div>
          </div>
          <div>
            <div className="text-xs text-[#9ea395]">{t.totalKm}</div>
            <div className="font-display font-mono-num text-3xl font-bold text-[#eeebe0]">
              {state.km} <span className="text-base font-normal text-[#a3a799]">{t.kmLabel}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9ea395]">{t.stopsVisited}</div>
            <div className="font-display font-mono-num text-3xl font-bold text-[#eeebe0]">{state.stopsVisited}</div>
          </div>
        </div>

        {/* Rescued vs Left Behind */}
        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div>
            <div className="mb-1.5 font-semibold text-[#b8bca9]">{t.rescuedList}</div>
            <p className="text-[#e8e5d8]">
              {rescued.length > 0 ? rescued.map((id) => t.crew[id].name).join(' · ') : t.none}
            </p>
          </div>
          <div>
            <div className="mb-1.5 font-semibold text-[#b8bca9]">{t.leftBehindList}</div>
            <p className="text-[#c7a19a]">
              {leftBehind.length > 0 ? leftBehind.map((id) => t.crew[id].name).join(' · ') : t.none}
            </p>
          </div>
        </div>

        {/* Ledger of Loss */}
        <div className="mt-5 border-t border-[#e2dec8]/12 pt-4">
          <div className="mb-2 text-xs font-semibold text-[#b8bca9]">{t.fallenLedger}</div>
          <div className="space-y-1.5 text-xs">
            {crewIds.map((id) => {
              const c = state.crew[id];
              const causeKey = c.deathCause ?? 'spore';
              return (
                <div key={id} className="flex items-center justify-between gap-4 border-b border-[#e2dec8]/8 pb-1.5">
                  <span className="font-medium text-[#eeebe0]">
                    {t.crew[id].name} <span className="text-[#8e9385]">({t.crew[id].role})</span>
                  </span>
                  <span className="text-right text-[#b9a7a4]">
                    {t.deathCauses[causeKey]} {c.deathDay ? `· ${t.dayLabel} ${c.deathDay}` : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Poetic farewell */}
        <p className="mt-6 text-sm italic leading-relaxed text-[#c9cbbd]">"{quote}"</p>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="border border-[#e29d47] bg-[#e29d47] px-7 py-3 text-sm font-semibold text-[#101411] hover:bg-[#f0b15d]"
          >
            {t.playAgain}
          </button>
        </div>
      </div>
    </div>
  );
};
