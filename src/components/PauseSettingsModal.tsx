import React from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { GRAPHICS_PRESETS, GraphicsPreset, GraphicsSettings } from '../data/gameData';
import { Language, LocaleDict } from '../i18n/locales';

interface PauseSettingsModalProps {
  t: LocaleDict;
  mode: 'pause' | 'settings';
  lang: Language;
  settings: GraphicsSettings;
  onChangeLang: (lang: Language) => void;
  onChangeSettings: (next: GraphicsSettings) => void;
  onResume: () => void;
  onRestart: () => void;
  onToTitle: () => void;
}

export const PauseSettingsModal: React.FC<PauseSettingsModalProps> = ({
  t,
  mode,
  lang,
  settings,
  onChangeLang,
  onChangeSettings,
  onResume,
  onRestart,
  onToTitle,
}) => {
  const applyPreset = (preset: GraphicsPreset) => {
    onChangeSettings({ ...settings, ...GRAPHICS_PRESETS[preset] });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4">
      <div className="scroll-thin max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#e2dec8]/20 bg-[#111613] p-6 text-[#e8e5d8]">
        <div className="mb-5 flex items-center justify-between border-b border-[#e2dec8]/12 pb-3">
          <h2 className="font-display text-2xl font-bold tracking-wide text-[#eeebe0]">
            {mode === 'pause' ? t.pause : t.settings}
          </h2>
          <button
            type="button"
            onClick={onResume}
            aria-label={t.close}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#e2dec8]/20 text-[#c9cbbd] hover:border-[#e29d47] hover:text-[#e29d47]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 text-sm">
          {/* Language */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#b8bca9]">{t.language}</span>
            <div className="flex items-center gap-1 border border-[#e2dec8]/15 bg-[#171d19] p-1">
              <button
                type="button"
                onClick={() => onChangeLang('id')}
                className={`px-3 py-1 text-xs font-medium ${lang === 'id' ? 'bg-[#e29d47] text-[#111613]' : 'text-[#c9cbbd]'}`}
              >
                {t.langId}
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-3 py-1 text-xs font-medium ${lang === 'en' ? 'bg-[#e29d47] text-[#111613]' : 'text-[#c9cbbd]'}`}
              >
                {t.langEn}
              </button>
            </div>
          </div>

          {/* Graphics Presets */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[#b8bca9]">{t.graphicsPreset}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'cinematic', 'high'] as GraphicsPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`border py-2 text-xs font-semibold transition-colors ${
                    settings.preset === p
                      ? 'border-[#e29d47] bg-[#e29d47] text-[#101411]'
                      : 'border-[#e2dec8]/20 bg-[#171d19] text-[#d5d8ca] hover:border-[#e29d47]/60'
                  }`}
                >
                  {p === 'low' ? t.presetLow : p === 'cinematic' ? t.presetCinematic : t.presetUltra}
                </button>
              ))}
            </div>
          </div>

          {/* Granular sliders */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#e2dec8]/10 pt-4 sm:grid-cols-2">
            <label className="space-y-1">
              <div className="flex justify-between text-xs text-[#a3a799]">
                <span>{t.resolutionScale}</span>
                <span className="font-mono-num text-[#e8e5d8]">{Math.round(settings.resolutionScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.2}
                step={0.05}
                value={settings.resolutionScale}
                onChange={(e) => onChangeSettings({ ...settings, resolutionScale: Number(e.target.value) })}
                className="w-full accent-[#e29d47]"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between text-xs text-[#a3a799]">
                <span>{t.exposure}</span>
                <span className="font-mono-num text-[#e8e5d8]">{settings.exposure.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.45}
                step={0.05}
                value={settings.exposure}
                onChange={(e) => onChangeSettings({ ...settings, exposure: Number(e.target.value) })}
                className="w-full accent-[#e29d47]"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between text-xs text-[#a3a799]">
                <span>{t.fovLabel}</span>
                <span className="font-mono-num text-[#e8e5d8]">{settings.fov}°</span>
              </div>
              <input
                type="range"
                min={62}
                max={88}
                step={1}
                value={settings.fov}
                onChange={(e) => onChangeSettings({ ...settings, fov: Number(e.target.value) })}
                className="w-full accent-[#e29d47]"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between text-xs text-[#a3a799]">
                <span>{t.sensitivity}</span>
                <span className="font-mono-num text-[#e8e5d8]">{settings.sensitivity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.0}
                step={0.1}
                value={settings.sensitivity}
                onChange={(e) => onChangeSettings({ ...settings, sensitivity: Number(e.target.value) })}
                className="w-full accent-[#e29d47]"
              />
            </label>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-3 border-t border-[#e2dec8]/10 pt-4 text-xs">
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, bokehFlare: !settings.bokehFlare })}
              className={`border px-3 py-2 text-left ${
                settings.bokehFlare ? 'border-[#e29d47] text-[#e8e5d8]' : 'border-[#e2dec8]/15 text-[#8f9486]'
              }`}
            >
              {t.bokehFlare}: {settings.bokehFlare ? t.on : t.off}
            </button>
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, filmGrain: !settings.filmGrain })}
              className={`border px-3 py-2 text-left ${
                settings.filmGrain ? 'border-[#e29d47] text-[#e8e5d8]' : 'border-[#e2dec8]/15 text-[#8f9486]'
              }`}
            >
              {t.filmGrain}: {settings.filmGrain ? t.on : t.off}
            </button>
            <button
              type="button"
              onClick={() =>
                onChangeSettings({
                  ...settings,
                  sporeDensity: settings.sporeDensity === 'high' ? 'low' : 'high',
                })
              }
              className="border border-[#e2dec8]/15 px-3 py-2 text-left text-[#d5d8ca]"
            >
              {t.sporeDensity}: {settings.sporeDensity === 'high' ? t.high : t.low}
            </button>
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, showTelemetry: !settings.showTelemetry })}
              className={`border px-3 py-2 text-left ${
                settings.showTelemetry ? 'border-[#e29d47] text-[#e8e5d8]' : 'border-[#e2dec8]/15 text-[#8f9486]'
              }`}
            >
              {t.telemetryToggle}: {settings.showTelemetry ? t.on : t.off}
            </button>
          </div>

          {/* Audio + Touch mode */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2dec8]/10 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeSettings({ ...settings, muted: !settings.muted })}
                aria-label={settings.muted ? t.unmute : t.mute}
                className="inline-flex h-9 w-9 items-center justify-center border border-[#e2dec8]/20 text-[#e8e5d8] hover:border-[#e29d47]"
              >
                {settings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volume}
                onChange={(e) => onChangeSettings({ ...settings, volume: Number(e.target.value), muted: false })}
                className="w-28 accent-[#e29d47]"
                aria-label={t.audioVolume}
              />
            </div>

            <div className="flex items-center gap-1 border border-[#e2dec8]/15 bg-[#171d19] p-1 text-xs">
              {(['auto', 'on', 'off'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, touchMode: m })}
                  className={`px-2.5 py-1 ${settings.touchMode === m ? 'bg-[#e29d47] text-[#111613]' : 'text-[#b8bca9]'}`}
                >
                  {m === 'auto' ? t.touchAuto : m === 'on' ? t.touchOn : t.touchOff}
                </button>
              ))}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#e2dec8]/12 pt-4">
            {mode === 'pause' && (
              <>
                <button
                  type="button"
                  onClick={onToTitle}
                  className="border border-[#e2dec8]/20 px-4 py-2 text-xs font-medium text-[#d5d8ca] hover:border-[#e29d47]"
                >
                  {t.toTitle}
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="border border-[#d45d4c]/60 px-4 py-2 text-xs font-medium text-[#ef9b8e] hover:bg-[#d45d4c]/20"
                >
                  {t.restart}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onResume}
              className="border border-[#e29d47] bg-[#e29d47] px-6 py-2 text-xs font-semibold text-[#101411] hover:bg-[#f0b15d]"
            >
              {mode === 'pause' ? t.resume : t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
