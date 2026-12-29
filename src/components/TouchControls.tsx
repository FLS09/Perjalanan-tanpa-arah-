import React, { useRef, useState } from 'react';
import { Flashlight, Hand, PersonStanding } from 'lucide-react';
import { LocaleDict } from '../i18n/locales';

interface TouchControlsProps {
  t: LocaleDict;
  visible: boolean;
  crouched: boolean;
  lightOn: boolean;
  actionLabel: string | null;
  showDrop: boolean;
  onMove: (x: number, y: number) => void;
  onLook: (dx: number, dy: number) => void;
  onAction: () => void;
  onDrop: () => void;
  onToggleCrouch: () => void;
  onToggleLight: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  t,
  visible,
  crouched,
  lightOn,
  actionLabel,
  showDrop,
  onMove,
  onLook,
  onAction,
  onDrop,
  onToggleCrouch,
  onToggleLight,
}) => {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const joyOrigin = useRef<{ x: number; y: number } | null>(null);
  const lookPrev = useRef<{ x: number; y: number } | null>(null);

  if (!visible) return null;

  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyOrigin.current) return;
    const dx = e.clientX - joyOrigin.current.x;
    const dy = e.clientY - joyOrigin.current.y;
    const maxR = 38;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    setKnob({ x: kx, y: ky });
    onMove(kx / maxR, ky / maxR);
  };

  const handleJoyEnd = () => {
    joyOrigin.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const handleLookStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPrev.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lookPrev.current) return;
    const dx = e.clientX - lookPrev.current.x;
    const dy = e.clientY - lookPrev.current.y;
    lookPrev.current = { x: e.clientX, y: e.clientY };
    onLook(dx, dy);
  };

  const handleLookEnd = () => {
    lookPrev.current = null;
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* Right-side invisible touch drag look pad */}
      <div
        className="pointer-events-auto absolute bottom-0 right-0 top-14 w-[48%]"
        onPointerDown={handleLookStart}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookEnd}
        onPointerCancel={handleLookEnd}
      />

      {/* Left Virtual Joystick */}
      <div
        className="pointer-events-auto absolute bottom-6 left-6 flex h-28 w-28 items-center justify-center rounded-full border border-[#e2dec8]/30 bg-[#101512]/55"
        onPointerDown={handleJoyStart}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
      >
        <div
          className="h-12 w-12 rounded-full border border-[#e29d47]/80 bg-[#e29d47]/35"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right Contextual Action Buttons */}
      <div className="pointer-events-auto absolute bottom-6 right-6 flex flex-col items-end gap-2.5">
        {actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="flex min-h-[52px] items-center gap-2 border border-[#e29d47] bg-[#e29d47] px-5 py-3 text-sm font-bold tracking-wide text-[#101411]"
          >
            <Hand className="h-4 w-4" aria-hidden="true" />
            <span>{actionLabel}</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          {showDrop && (
            <button
              type="button"
              onClick={onDrop}
              className="min-h-[44px] border border-[#e2dec8]/30 bg-[#101512]/85 px-3.5 text-xs font-semibold text-[#e8e5d8]"
            >
              {t.actDrop}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCrouch}
            aria-label={crouched ? t.actStand : t.actCrouch}
            className={`flex min-h-[44px] items-center gap-1.5 border px-3 text-xs font-semibold ${
              crouched
                ? 'border-[#e29d47] bg-[#e29d47]/25 text-[#f0c581]'
                : 'border-[#e2dec8]/25 bg-[#101512]/80 text-[#e8e5d8]'
            }`}
          >
            <PersonStanding className="h-4 w-4" aria-hidden="true" />
            <span>{crouched ? t.actStand : t.actCrouch}</span>
          </button>
          <button
            type="button"
            onClick={onToggleLight}
            aria-label={t.actLight}
            className={`flex min-h-[44px] items-center gap-1.5 border px-3 text-xs font-semibold ${
              lightOn
                ? 'border-[#e29d47] bg-[#e29d47]/25 text-[#f0c581]'
                : 'border-[#e2dec8]/25 bg-[#101512]/80 text-[#a3a799]'
            }`}
          >
            <Flashlight className="h-4 w-4" aria-hidden="true" />
            <span>{t.actLight}</span>
          </button>
        </div>
      </div>

      {/* Portrait rotate recommendation */}
      <div className="portrait:flex hidden absolute left-1/2 top-16 -translate-x-1/2 whitespace-nowrap border border-[#e29d47]/40 bg-[#101512]/90 px-3 py-1.5 text-[11px] text-[#e8d5b3]">
        {t.rotateHint}
      </div>
    </div>
  );
};
