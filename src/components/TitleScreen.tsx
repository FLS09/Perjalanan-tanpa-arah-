import React from 'react';
import { Globe, Settings } from 'lucide-react';
import { Language, LocaleDict } from '../i18n/locales';

interface TitleScreenProps {
  t: LocaleDict;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onStart: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  t,
  lang,
  onChangeLang,
  onStart,
  onOpenSettings,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-6 sm:p-10 md:p-14">
      {/* Subtle scrim on left negative space so typography is razor crisp */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(10,14,11,0.84) 0%, rgba(10,14,11,0.48) 46%, rgba(10,14,11,0.08) 100%)',
        }}
      />

      {/* Top row: Language switcher + Settings icon */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <div
          className="pointer-events-auto inline-flex items-center border border-[#e2dec8]/20 bg-[#101512]/85 p-1"
          role="group"
          aria-label={t.language}
        >
          <Globe className="mx-2 h-3.5 w-3.5 text-[#a3a799]" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onChangeLang('id')}
            className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
              lang === 'id' ? 'bg-[#e29d47] text-[#111512]' : 'text-[#c9cbbd] hover:text-white'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
              lang === 'en' ? 'bg-[#e29d47] text-[#111512]' : 'text-[#c9cbbd] hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={t.settings}
          className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center border border-[#e2dec8]/20 bg-[#101512]/85 text-[#e8e5d8] transition-colors hover:border-[#e29d47] hover:text-[#e29d47]"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Left-third negative-space title emblem & primary action */}
      <div className="relative z-10 max-w-xl">
        {/* Bespoke inline SVG Title Lockup */}
        <svg
          viewBox="0 0 540 54"
          className="mb-3 h-auto w-[min(420px,82vw)]"
          aria-hidden="true"
        >
          <line x1="0" y1="27" x2="48" y2="27" stroke="#e29d47" strokeWidth="2.5" />
          <rect x="56" y="21" width="12" height="12" fill="none" stroke="#e29d47" strokeWidth="2" />
          <circle cx="62" cy="27" r="2.2" fill="#b58fc7" />
          <path d="M84 36 L104 16 L124 36" fill="none" stroke="#8e9483" strokeWidth="1.6" />
          <path d="M108 36 L124 20 L144 36" fill="none" stroke="#6d8560" strokeWidth="1.6" />
          <line x1="158" y1="27" x2="360" y2="27" stroke="rgba(226,222,200,0.22)" strokeWidth="1" />
        </svg>

        <h1 className="font-display text-balance text-5xl font-bold leading-[0.95] tracking-tight text-[#eeebe0] sm:text-6xl md:text-7xl">
          {t.appTitle}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#b9bdb0] sm:text-base">
          {t.appSubtitle}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="pointer-events-auto whitespace-nowrap border border-[#e29d47] bg-[#e29d47] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#101411] transition-colors hover:bg-[#f0b15d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e29d47]"
          >
            {t.play}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="pointer-events-auto whitespace-nowrap border border-[#e2dec8]/25 bg-[#101512]/80 px-5 py-3.5 text-sm font-medium text-[#e8e5d8] transition-colors hover:border-[#e29d47] hover:text-[#e29d47]"
          >
            {t.settings}
          </button>
        </div>
      </div>

      {/* Flat borderless inline control hint */}
      <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-[#9ea395]">
        <span>{t.controlHintPc}</span>
      </div>
    </div>
  );
};
