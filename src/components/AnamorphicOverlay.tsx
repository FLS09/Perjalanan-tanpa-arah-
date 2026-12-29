import React from 'react';

interface AnamorphicOverlayProps {
  activeBars: boolean;
  bokehFlare: boolean;
  filmGrain: boolean;
  subtitle?: string | null;
  skipLabel?: string;
  onSkip?: () => void;
  vignetteDanger?: number; // 0-1
  lensTag?: string;
}

const OVAL_BOKEH = [
  { x: '16%', y: '28%', w: 68, h: 24, c: 'rgba(226, 157, 71, 0.14)' },
  { x: '78%', y: '34%', w: 92, h: 28, c: 'rgba(181, 143, 199, 0.12)' },
  { x: '62%', y: '72%', w: 54, h: 18, c: 'rgba(226, 157, 71, 0.11)' },
  { x: '28%', y: '68%', w: 74, h: 22, c: 'rgba(218, 212, 188, 0.08)' },
];

export const AnamorphicOverlay: React.FC<AnamorphicOverlayProps> = ({
  activeBars,
  bokehFlare,
  filmGrain,
  subtitle,
  skipLabel,
  onSkip,
  vignetteDanger = 0,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* Soft edge chromatic aberration & vignette */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${bokehFlare ? 'anamorphic-edge' : ''}`}
        style={{
          background: `radial-gradient(ellipse at center, transparent 42%, rgba(8,10,9,${0.55 + vignetteDanger * 0.25}) 100%)`,
        }}
      />

      {/* Danger / Spore peripheral tint */}
      {vignetteDanger > 0.05 && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(ellipse at center, transparent 52%, rgba(132, 48, 42, ${vignetteDanger * 0.45}) 100%)`,
          }}
        />
      )}

      {/* Lightweight CSS horizontal oval bokeh lights & flare streak */}
      {bokehFlare && (
        <div className="absolute inset-0">
          {OVAL_BOKEH.map((b, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: b.x,
                top: b.y,
                width: `${b.w}px`,
                height: `${b.h}px`,
                borderRadius: '9999px',
                background: `radial-gradient(ellipse at center, ${b.c} 0%, transparent 72%)`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          ))}
          <div
            className="absolute left-0 right-0 top-[46%] h-[2px] opacity-35"
            style={{
              background:
                'linear-gradient(90deg, transparent 5%, rgba(226,157,71,0.35) 36%, rgba(255,244,214,0.55) 50%, rgba(181,143,199,0.28) 64%, transparent 95%)',
            }}
          />
        </div>
      )}

      {/* Subtle film grain */}
      {filmGrain && <div className="film-grain absolute inset-0 opacity-[0.07]" />}

      {/* 2.39:1 Anamorphic Black Bars */}
      <div
        className="absolute left-0 right-0 top-0 h-[11vh] bg-[#070908] transition-transform duration-500 ease-out"
        style={{ transform: activeBars ? 'translateY(0)' : 'translateY(-102%)' }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 flex h-[13vh] flex-col items-center justify-center bg-[#070908] px-6 text-center transition-transform duration-500 ease-out"
        style={{ transform: activeBars ? 'translateY(0)' : 'translateY(102%)' }}
      >
        {subtitle && (
          <p className="max-w-2xl text-sm font-medium tracking-wide text-[#eae6d9] sm:text-base md:text-lg">
            {subtitle}
          </p>
        )}
      </div>

      {/* Skip button during active cutscenes */}
      {activeBars && onSkip && skipLabel && (
        <button
          type="button"
          onClick={onSkip}
          className="pointer-events-auto absolute bottom-[15vh] right-6 border border-[#e2dec8]/30 bg-[#101512]/90 px-4 py-2 text-xs font-medium tracking-wide text-[#e8e5d8] transition-colors hover:border-[#e29d47] hover:text-[#e29d47]"
        >
          {skipLabel}
        </button>
      )}
    </div>
  );
};
