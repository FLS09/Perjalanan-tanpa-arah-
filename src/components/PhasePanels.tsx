import React, { useState } from 'react';
import {
  Cat,
  Droplets,
  Flame,
  Flashlight,
  Fuel,
  Heart,
  Pause,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { CrewId, ITEM_DEFS, ItemId } from '../data/gameData';
import { CarriedState, ScenePrompt, TelemetryData } from '../engine/scene3d';
import {
  GameState,
  getLivingCrewIds,
  getLivingHumanCrew,
  getSporeStage,
  getTrunkCapacity,
  getUsedTrunkSlots,
  hasActiveTrait,
} from '../engine/state';
import { LocaleDict } from '../i18n/locales';

interface TopUtilityBarProps {
  t: LocaleDict;
  state: GameState;
  telemetry: TelemetryData | null;
  showTelemetry: boolean;
  onPause: () => void;
}

export const TopHudStrip: React.FC<TopUtilityBarProps> = ({
  t,
  state,
  telemetry,
  showTelemetry,
  onPause,
}) => {
  const phaseTitle =
    state.phase === 'evac'
      ? t.phaseEvac
      : state.phase === 'cabin'
        ? t.phaseCabin
        : state.phase === 'drive'
          ? t.phaseDrive
          : state.phase === 'trunk'
            ? t.phaseTrunk
            : state.phase === 'explore'
              ? t.phaseExplore
              : t.phaseNight;

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-0 z-30 flex items-start justify-between p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#101512]/82 px-3 py-1.5 text-xs text-[#e8e5d8] border border-[#e2dec8]/14">
        <span className="font-display text-sm font-semibold tracking-wide text-[#e29d47]">{phaseTitle}</span>
        <span aria-hidden="true" className="text-[#5e6457]">·</span>
        <span className="font-mono-num">
          {t.dayLabel} {state.day}
        </span>
        <span aria-hidden="true" className="text-[#5e6457]">·</span>
        <span className="text-[#b8bca9]">
          {state.season === 'monsoon' ? t.seasonMonsoon : t.seasonDry}
        </span>
        <span aria-hidden="true" className="text-[#5e6457]">·</span>
        <span className="font-mono-num">
          {t.fuel} {Math.round(state.van.fuel)}%
        </span>
        <span aria-hidden="true" className="text-[#5e6457]">·</span>
        <span className="font-mono-num">
          {t.seal} {Math.round(state.van.seal)}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        {showTelemetry && telemetry && (
          <div className="hidden sm:flex items-center gap-2 border border-[#e2dec8]/12 bg-[#101512]/82 px-2.5 py-1.5 font-mono-num text-[11px] text-[#b8bca9]">
            <span>{telemetry.fps} FPS</span>
            <span>{telemetry.frameMs}ms</span>
            <span>{telemetry.drawCalls}DC</span>
            <span>{telemetry.triangles}Δ</span>
          </div>
        )}
        <button
          type="button"
          onClick={onPause}
          aria-label={t.pause}
          tabIndex={-1}
          className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center border border-[#e2dec8]/20 bg-[#101512]/85 text-[#e8e5d8] hover:border-[#e29d47] hover:text-[#e29d47]"
        >
          <Pause className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

interface EvacHudProps {
  t: LocaleDict;
  state: GameState;
  prompt: ScenePrompt | null;
  carried: CarriedState;
  onDepart: () => void;
  onInteract: () => void;
}

export const EvacHud: React.FC<EvacHudProps> = ({
  t,
  state,
  prompt,
  carried,
  onDepart,
  onInteract,
}) => {
  const sec = Math.max(0, Math.ceil(state.evacTimer));
  const urgent = sec <= 10;
  const used = getUsedTrunkSlots(state);
  const cap = getTrunkCapacity(state);

  const carriedLabel = carried.crewId
    ? t.crew[carried.crewId].name
    : carried.items.length > 0
      ? carried.items.map((id) => t.items[id].name).join(' + ')
      : t.emptyHands;

  const promptText = prompt
    ? prompt.kind === 'van_trunk'
      ? t.vanZoneLabel
      : prompt.kind === 'van_driver'
        ? t.driverDoorLabel
        : prompt.kind === 'crew' && prompt.crewId
          ? `${t.actCarry}: ${t.crew[prompt.crewId].name}`
          : prompt.kind === 'item' && prompt.itemId
            ? `${t.actTake}: ${t.items[prompt.itemId].name}`
            : null
    : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* Center 60s timer */}
      <div className="absolute left-1/2 top-14 -translate-x-1/2 text-center">
        <div
          className={`font-display font-mono-num text-5xl font-bold leading-none sm:text-6xl ${
            urgent ? 'text-[#e06452]' : 'text-[#eeebe0]'
          }`}
          style={{ textShadow: '0 2px 10px rgba(0,0,0,0.85)' }}
        >
          {sec}
        </div>
        <div className="mt-1 text-[11px] text-[#c9cbbd]">{t.evacHUDHint}</div>
      </div>

      {/* Crosshair */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div
          className={`h-2.5 w-2.5 rounded-full border ${
            prompt ? 'scale-125 border-[#e29d47] bg-[#e29d47]/50' : 'border-[#e8e5d8]/75'
          } transition-transform`}
        />
      </div>

      {/* Context interact prompt */}
      {promptText && (
        <button
          type="button"
          onClick={onInteract}
          className="pointer-events-auto fixed left-1/2 top-[58%] -translate-x-1/2 border border-[#e29d47] bg-[#101512]/90 px-4 py-2 text-xs font-semibold tracking-wide text-[#f2c885]"
        >
          [E] {promptText}
        </button>
      )}

      {/* Bottom status strip + Depart shortcut */}
      <div className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-4 border border-[#e2dec8]/16 bg-[#101512]/88 px-4 py-2.5 text-xs sm:flex">
        <div>
          <span className="text-[#9ea395]">{t.hands}: </span>
          <span className="font-semibold text-[#eeebe0]">{carriedLabel}</span>
        </div>
        <span aria-hidden="true" className="text-[#5e6457]">·</span>
        <div className="font-mono-num">
          <span className="text-[#9ea395]">{t.cargo}: </span>
          <span className="font-semibold text-[#eeebe0]">{used}/{cap}</span>
        </div>
        <button
          type="button"
          onClick={onDepart}
          className="pointer-events-auto border border-[#6d8560] bg-[#6d8560]/30 px-3.5 py-1.5 font-semibold text-[#dce8d4] hover:bg-[#6d8560]/50"
        >
          {t.departNow}
        </button>
      </div>
    </div>
  );
};

interface ExploreHudProps {
  t: LocaleDict;
  state: GameState;
  prompt: ScenePrompt | null;
  noise: number;
  battery: number;
  crouched: boolean;
  lightOn: boolean;
  petWarn: 'spore' | 'creature' | null;
  synergyToast: string | null;
  onInteract: () => void;
  onReturn: () => void;
}

export const ExploreHud: React.FC<ExploreHudProps> = ({
  t,
  state,
  prompt,
  noise,
  battery,
  crouched,
  lightOn,
  petWarn,
  synergyToast,
  onInteract,
  onReturn,
}) => {
  const explorer = state.exploration ? state.crew[state.exploration.explorerId] : state.crew.father;

  const promptText = prompt
    ? prompt.kind === 'return_van'
      ? t.returnToVan
      : prompt.kind === 'synergy' && prompt.synergyType
        ? t.synergy[prompt.synergyType].prompt
        : prompt.kind === 'item' && prompt.itemId
          ? `${t.actTake}: ${t.items[prompt.itemId].name}`
          : null
    : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* Crosshair */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div
          className={`h-2.5 w-2.5 rounded-full border ${
            prompt ? 'scale-125 border-[#e29d47] bg-[#e29d47]/50' : 'border-[#e8e5d8]/75'
          }`}
        />
      </div>

      {/* Pet early warning */}
      {petWarn && (
        <div className="fixed left-1/2 top-16 -translate-x-1/2 flex items-center gap-2 border border-[#e29d47] bg-[#101512]/92 px-4 py-2 text-xs font-medium text-[#f2c885]">
          <Cat className="h-4 w-4" aria-hidden="true" />
          <span>{petWarn === 'creature' ? t.petWarnCreature : t.petWarnSpore}</span>
        </div>
      )}

      {/* Synergy toast */}
      {synergyToast && (
        <div className="fixed left-1/2 top-28 -translate-x-1/2 max-w-md border border-[#b58fc7]/70 bg-[#141217]/95 px-4 py-2.5 text-center text-xs text-[#e9dced]">
          {synergyToast}
        </div>
      )}

      {promptText && (
        <button
          type="button"
          onClick={onInteract}
          className="pointer-events-auto fixed left-1/2 top-[58%] -translate-x-1/2 border border-[#e29d47] bg-[#101512]/90 px-4 py-2 text-xs font-semibold text-[#f2c885]"
        >
          [E] {promptText}
        </button>
      )}

      {/* Bottom compact explorer stats */}
      <div className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-4 border border-[#e2dec8]/16 bg-[#101512]/88 px-4 py-2.5 text-xs sm:flex">
        <span className="font-mono-num flex items-center gap-1 text-[#eeebe0]">
          <Heart className="h-3.5 w-3.5 text-[#d45d4c]" aria-hidden="true" />
          {Math.round(explorer.health)}
        </span>
        <span className="font-mono-num text-[#c7a1d6]">
          {t.sporeLoad} {Math.round(explorer.spore)}%
        </span>
        <span className="font-mono-num text-[#d5d8ca]">
          {t.noise} {noise}%
        </span>
        <span className="font-mono-num flex items-center gap-1 text-[#f0c581]">
          <Flashlight className="h-3.5 w-3.5" aria-hidden="true" />
          {lightOn ? `${battery}%` : t.off}
        </span>
        <span className="text-[#a3a799]">{crouched ? t.actCrouch : t.actStand}</span>
        <button
          type="button"
          onClick={onReturn}
          className="pointer-events-auto border border-[#6d8560] bg-[#6d8560]/30 px-3 py-1 font-semibold text-[#dce8d4] hover:bg-[#6d8560]/50"
        >
          {t.returnToVan}
        </button>
      </div>
    </div>
  );
};

interface CabinPanelProps {
  t: LocaleDict;
  state: GameState;
  onRation: (crewId: CrewId, kind: 'water' | 'food' | 'antifungal' | 'firstaid' | 'coffee') => void;
  onVanAction: (kind: 'patch_seal' | 'repair_engine' | 'change_tire' | 'boil_water') => void;
  onIsolate: (crewId: CrewId) => void;
  onLeaveMember: (crewId: CrewId) => void;
  onContinueDrive: () => void;
  onResolveEvent: (choice: 'A' | 'B') => void;
}

export const CabinPanel: React.FC<CabinPanelProps> = ({
  t,
  state,
  onRation,
  onVanAction,
  onIsolate,
  onLeaveMember,
  onContinueDrive,
  onResolveEvent,
}) => {
  const [confirmLeave, setConfirmLeave] = useState<CrewId | null>(null);
  const living = getLivingCrewIds(state);
  const used = getUsedTrunkSlots(state);
  const cap = getTrunkCapacity(state);

  const count = (id: ItemId) => state.inventory[id] ?? 0;

  // Active Milestone / Missing Crew Event overlay takes center stage
  if (state.activeEvent) {
    const ev = state.activeEvent;
    if (ev.kind === 'milestone' && t.milestones[ev.id]) {
      const m = t.milestones[ev.id];
      return (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/48 p-4 pb-10 sm:items-center">
          <div className="w-full max-w-lg border border-[#e29d47]/45 bg-[#101512]/96 p-6 text-[#e8e5d8]">
            <h2 className="font-display text-3xl font-bold text-[#eeebe0]">{m.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c9cbbd]">{m.body}</p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => onResolveEvent('A')}
                className="flex-1 border border-[#e29d47] bg-[#e29d47] px-4 py-2.5 text-xs font-semibold text-[#101411] hover:bg-[#f0b15d]"
              >
                {m.choiceA}
              </button>
              <button
                type="button"
                onClick={() => onResolveEvent('B')}
                className="flex-1 border border-[#e2dec8]/25 bg-[#171d19] px-4 py-2.5 text-xs font-medium text-[#e8e5d8] hover:border-[#e29d47]"
              >
                {m.choiceB}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (ev.kind === 'missing_return' && ev.missingCrewId) {
      const name = t.crew[ev.missingCrewId].name;
      const body = (ev.missingInfected ? t.missingReturn.bodyInfected : t.missingReturn.bodyHuman).replace('{name}', name);
      return (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/52 p-4 pb-10 sm:items-center">
          <div className="w-full max-w-lg border border-[#b58fc7]/50 bg-[#121014]/96 p-6 text-[#e8e5d8]">
            <h2 className="font-display text-3xl font-bold text-[#eeebe0]">{t.missingReturn.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c9cbbd]">{body}</p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => onResolveEvent('A')}
                className="flex-1 border border-[#e29d47] bg-[#e29d47] px-4 py-2.5 text-xs font-semibold text-[#101411]"
              >
                {t.missingReturn.accept}
              </button>
              <button
                type="button"
                onClick={() => onResolveEvent('B')}
                className="flex-1 border border-[#d45d4c]/60 bg-[#1c1515] px-4 py-2.5 text-xs font-medium text-[#efa094]"
              >
                {t.missingReturn.refuse}
              </button>
            </div>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-end justify-center p-3 pt-16 sm:p-5">
      <div className="pointer-events-auto scroll-thin max-h-[58vh] w-full max-w-5xl overflow-y-auto border border-[#e2dec8]/18 bg-[#101512]/92 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b border-[#e2dec8]/12 pb-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#eeebe0]">{t.cabinTitle}</h2>
            <p className="text-xs text-[#a3a799]">
              {t.cabinDesc} · {t.cargo} {used}/{cap} {t.slots}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#c9cbbd]">
              {t.items.water.name}: <strong className="font-mono-num text-[#eeebe0]">{count('water')}</strong>
            </span>
            <span aria-hidden="true" className="text-[#5e6457]">·</span>
            <span className="text-[#c9cbbd]">
              {t.items.food.name}: <strong className="font-mono-num text-[#eeebe0]">{count('food')}</strong>
            </span>
            <span aria-hidden="true" className="text-[#5e6457]">·</span>
            <span className="text-[#c9cbbd]">
              {t.items.antifungal.name}: <strong className="font-mono-num text-[#eeebe0]">{count('antifungal')}</strong>
            </span>
            <span aria-hidden="true" className="text-[#5e6457]">·</span>
            <span className="text-[#c9cbbd]">
              {t.items.firstaid.name}: <strong className="font-mono-num text-[#eeebe0]">{count('firstaid')}</strong>
            </span>
          </div>
        </div>

        {/* Crew rows */}
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {living.map((id) => {
            const c = state.crew[id];
            const stage = getSporeStage(c.spore);
            const conds: string[] = [];
            if (stage === 1) conds.push(t.condSpore1);
            if (stage === 2) conds.push(t.condSpore2);
            if (stage === 3) conds.push(t.condSpore3);
            if (c.fever) conds.push(t.condFever);
            if (c.wounded) conds.push(t.condWounded);
            if (c.grieving) conds.push(t.condGrieving);
            if (c.isolated) conds.push(t.condIsolated);
            if (c.energy <= 1) conds.push(t.condTired);
            if (conds.length === 0) conds.push(t.condHealthy);

            return (
              <div key={id} className="border border-[#e2dec8]/12 bg-[#161c18] p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#eeebe0]">{t.crew[id].name}</span>
                    <span className="ml-2 text-[#8f9486]">{t.crew[id].role}</span>
                  </div>
                  <span className={`font-medium ${stage >= 2 || c.wounded ? 'text-[#e08b7d]' : 'text-[#9ea395]'}`}>
                    {conds.join(' · ')}
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-4 gap-2 font-mono-num text-[11px] text-[#b8bca9]">
                  <span>HP {Math.round(c.health)}</span>
                  <span>{t.hunger} {Math.round(c.hunger)}</span>
                  <span>{t.thirst} {Math.round(c.thirst)}</span>
                  <span className={stage > 0 ? 'text-[#c7a1d6]' : ''}>{t.sporeLoad} {Math.round(c.spore)}%</span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={count('water') < 1}
                    onClick={() => onRation(id, 'water')}
                    className="border border-[#4b8ca8]/50 px-2 py-1 text-[11px] text-[#b8e0f0] disabled:opacity-35 hover:bg-[#4b8ca8]/20"
                  >
                    + {t.giveWater}
                  </button>
                  <button
                    type="button"
                    disabled={count('food') < 1}
                    onClick={() => onRation(id, 'food')}
                    className="border border-[#c29446]/50 px-2 py-1 text-[11px] text-[#f0d095] disabled:opacity-35 hover:bg-[#c29446]/20"
                  >
                    + {t.giveFood}
                  </button>
                  <button
                    type="button"
                    disabled={count('antifungal') < 1}
                    onClick={() => onRation(id, 'antifungal')}
                    className="border border-[#b58fc7]/50 px-2 py-1 text-[11px] text-[#dfc3eb] disabled:opacity-35 hover:bg-[#b58fc7]/20"
                  >
                    {t.giveMeds}
                  </button>
                  <button
                    type="button"
                    disabled={count('firstaid') < 1}
                    onClick={() => onRation(id, 'firstaid')}
                    className="border border-[#d45d4c]/50 px-2 py-1 text-[11px] text-[#f0b3aa] disabled:opacity-35 hover:bg-[#d45d4c]/20"
                  >
                    {t.giveFirstAid}
                  </button>
                  {id !== 'father' && id !== 'pet' && (
                    <button
                      type="button"
                      disabled={!c.isolated && count('tarp') < 1}
                      onClick={() => onIsolate(id)}
                      className="border border-[#e2dec8]/20 px-2 py-1 text-[11px] text-[#c9cbbd] disabled:opacity-35 hover:border-[#e29d47]"
                    >
                      {c.isolated ? t.unisolateMember : t.isolateMember}
                    </button>
                  )}
                  {id !== 'father' && stage >= 2 && (
                    <button
                      type="button"
                      onClick={() => setConfirmLeave(id)}
                      className="border border-[#d45d4c]/60 px-2 py-1 text-[11px] text-[#ef9b8e] hover:bg-[#d45d4c]/20"
                    >
                      {t.leaveBehindMember}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Van Maintenance & Continue */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2dec8]/12 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              disabled={count('tarp') < 1}
              onClick={() => onVanAction('patch_seal')}
              className="flex items-center gap-1.5 border border-[#e2dec8]/20 px-2.5 py-1.5 text-[#d5d8ca] disabled:opacity-35 hover:border-[#e29d47]"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              {t.patchSeal} ({count('tarp')})
            </button>
            <button
              type="button"
              disabled={count('tools') < 1}
              onClick={() => onVanAction('repair_engine')}
              className="flex items-center gap-1.5 border border-[#e2dec8]/20 px-2.5 py-1.5 text-[#d5d8ca] disabled:opacity-35 hover:border-[#e29d47]"
            >
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              {t.repairEngine} ({count('tools')})
            </button>
            <button
              type="button"
              disabled={count('tire') < 1}
              onClick={() => onVanAction('change_tire')}
              className="border border-[#e2dec8]/20 px-2.5 py-1.5 text-[#d5d8ca] disabled:opacity-35 hover:border-[#e29d47]"
            >
              {t.changeTire} ({count('tire')})
            </button>
            {count('raw_water') > 0 && (
              <button
                type="button"
                disabled={count('lighter') < 1}
                onClick={() => onVanAction('boil_water')}
                className="flex items-center gap-1.5 border border-[#e29d47]/50 px-2.5 py-1.5 text-[#f0c581] disabled:opacity-35"
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {t.boilWater}
              </button>
            )}
            {count('coffee') > 0 && (
              <button
                type="button"
                onClick={() => onRation('father', 'coffee')}
                className="border border-[#c29446]/50 px-2.5 py-1.5 text-[#f0d095]"
              >
                {t.giveMorale} ({count('coffee')})
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onContinueDrive}
            className="border border-[#e29d47] bg-[#e29d47] px-6 py-2.5 text-xs font-semibold text-[#101411] hover:bg-[#f0b15d]"
          >
            {t.continueBtn}
          </button>
        </div>

        {confirmLeave && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#d45d4c]/60 bg-[#1e1413] p-3 text-xs">
            <span>{t.leaveBehindConfirm} ({t.crew[confirmLeave].name})</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onLeaveMember(confirmLeave);
                  setConfirmLeave(null);
                }}
                className="bg-[#d45d4c] px-3 py-1 font-semibold text-white"
              >
                {t.confirm}
              </button>
              <button
                type="button"
                onClick={() => setConfirmLeave(null)}
                className="border border-[#e2dec8]/20 px-3 py-1 text-[#d5d8ca]"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface DriveJournalProps {
  t: LocaleDict;
  state: GameState;
  onSelectStop: (id: string) => void;
  onSkip: () => void;
}

export const DriveJournalPanel: React.FC<DriveJournalProps> = ({
  t,
  state,
  onSelectStop,
  onSkip,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-end justify-end p-4 pt-16 sm:p-6">
      <div className="pointer-events-auto scroll-thin max-h-[82vh] w-full max-w-md overflow-y-auto border border-[#e2dec8]/20 bg-[#101512]/92 p-5 text-[#e8e5d8]">
        <h2 className="font-display text-3xl font-bold text-[#eeebe0]">{t.journalTitle}</h2>
        <p className="mt-1 text-xs text-[#a3a799]">{t.journalDesc}</p>

        <div className="mt-4 space-y-2.5">
          {state.travelChoices.map((ch) => {
            const locDef = t.locations[ch.location];
            const canAfford = state.van.fuel >= ch.fuelCost;
            return (
              <button
                key={ch.id}
                type="button"
                disabled={!canAfford}
                onClick={() => onSelectStop(ch.id)}
                className="w-full border border-[#e2dec8]/18 bg-[#161c18] p-3.5 text-left transition-colors hover:border-[#e29d47] disabled:opacity-40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-semibold text-[#eeebe0]">{locDef.name}</span>
                  <span className={`font-mono-num text-[11px] ${ch.danger === 3 ? 'text-[#e07d6d]' : ch.danger === 2 ? 'text-[#e29d47]' : 'text-[#89ad79]'}`}>
                    {ch.danger === 3 ? t.stopHintDanger : t.stopHintSafe}
                  </span>
                </div>
                <p className="mt-1.5 text-xs italic text-[#b8bca9]">"{locDef.hints[ch.hintIndex % locDef.hints.length]}"</p>
                <div className="mt-2 flex items-center gap-3 font-mono-num text-[11px] text-[#9ea395]">
                  <span className="flex items-center gap-1">
                    <Fuel className="h-3 w-3" aria-hidden="true" /> -{ch.fuelCost}%
                  </span>
                  <span>
                    {t.estEnergy}: -{ch.energyCost}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 border-t border-[#e2dec8]/12 pt-3">
          <button
            type="button"
            onClick={onSkip}
            className="w-full border border-[#e2dec8]/25 bg-[#181f1b] py-2.5 text-xs font-medium text-[#d5d8ca] hover:border-[#e29d47]"
          >
            {t.keepDriving}
          </button>
          <p className="mt-1.5 text-center text-[11px] text-[#8e9385]">{t.skipCostHint}</p>
        </div>
      </div>
    </div>
  );
};

interface TrunkPrepProps {
  t: LocaleDict;
  state: GameState;
  onLaunch: (explorerId: CrewId, gear: ItemId[], bringPet: boolean) => void;
  onSkip: () => void;
}

export const TrunkPrepPanel: React.FC<TrunkPrepProps> = ({
  t,
  state,
  onLaunch,
  onSkip,
}) => {
  const livingHumans = getLivingHumanCrew(state);
  const eligible = livingHumans.filter((c) => c.energy >= 2);
  const [explorer, setExplorer] = useState<CrewId>(eligible[0]?.id ?? 'father');
  const [gear, setGear] = useState<ItemId[]>([]);
  const [bringPet, setBringPet] = useState(false);

  const hasPet = hasActiveTrait(state, 'pet');
  const maxGear = bringPet ? 1 : 2;
  const invKeys = (Object.keys(state.inventory) as ItemId[]).filter((k) => (state.inventory[k] ?? 0) > 0 && ITEM_DEFS[k]);

  const toggleGear = (id: ItemId) => {
    if (gear.includes(id)) {
      setGear(gear.filter((g) => g !== id));
    } else if (gear.length < maxGear) {
      setGear([...gear, id]);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-end justify-center p-4">
      <div className="pointer-events-auto scroll-thin max-h-[58vh] w-full max-w-3xl overflow-y-auto border border-[#e2dec8]/20 bg-[#101512]/94 p-5 text-[#e8e5d8]">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#e2dec8]/12 pb-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#eeebe0]">{t.trunkTitle}</h2>
            <p className="text-xs text-[#a3a799]">
              {state.currentLocation ? t.locations[state.currentLocation].name : ''} · {state.currentLocation ? t.locations[state.currentLocation].synergyHint : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="border border-[#e2dec8]/20 px-3 py-1.5 text-xs text-[#c9cbbd] hover:border-[#e29d47]"
          >
            {t.skip}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-2 text-xs font-semibold text-[#b8bca9]">{t.chooseExplorer}</div>
            <div className="space-y-1.5">
              {livingHumans.map((c) => {
                const ok = c.energy >= 2;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!ok}
                    onClick={() => setExplorer(c.id)}
                    className={`flex w-full items-center justify-between border px-3 py-2 text-xs ${
                      explorer === c.id && ok
                        ? 'border-[#e29d47] bg-[#e29d47]/20 text-[#eeebe0]'
                        : 'border-[#e2dec8]/15 bg-[#161c18] text-[#c9cbbd] disabled:opacity-35'
                    }`}
                  >
                    <span>{t.crew[c.id].name}</span>
                    <span className="font-mono-num">
                      {ok ? `${t.energy} ${c.energy}/4` : t.needEnergy}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-[#b8bca9]">{t.chooseGear}</div>
            <div className="flex flex-wrap gap-1.5">
              {hasPet && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !bringPet;
                    setBringPet(next);
                    if (next && gear.length > 1) setGear(gear.slice(0, 1));
                  }}
                  className={`flex items-center gap-1 border px-2.5 py-1.5 text-xs ${
                    bringPet ? 'border-[#e29d47] bg-[#e29d47]/25 text-[#f0c581]' : 'border-[#e2dec8]/20 text-[#c9cbbd]'
                  }`}
                >
                  <Cat className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.crew.pet.name}
                </button>
              )}
              {invKeys.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleGear(id)}
                  className={`border px-2.5 py-1.5 text-xs ${
                    gear.includes(id)
                      ? 'border-[#e29d47] bg-[#e29d47]/25 text-[#f0c581]'
                      : 'border-[#e2dec8]/18 bg-[#161c18] text-[#c9cbbd]'
                  }`}
                >
                  {t.items[id].name}
                </button>
              ))}
            </div>
            {hasPet && <p className="mt-2 text-[11px] text-[#9ea395]">{t.petSlotNote}</p>}
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-[#e2dec8]/12 pt-3">
          <button
            type="button"
            disabled={eligible.length === 0}
            onClick={() => onLaunch(explorer, gear, bringPet)}
            className="border border-[#e29d47] bg-[#e29d47] px-6 py-2.5 text-xs font-semibold text-[#101411] disabled:opacity-35"
          >
            {t.launchExplore}
          </button>
        </div>
      </div>
    </div>
  );
};

interface NightWatchProps {
  t: LocaleDict;
  state: GameState;
  onResolve: (watchId: CrewId, choice: 'watch' | 'lights_off' | 'radio' | 'barricade' | 'burn') => void;
}

export const NightWatchPanel: React.FC<NightWatchProps> = ({ t, state, onResolve }) => {
  const living = getLivingHumanCrew(state);
  const [watchId, setWatchId] = useState<CrewId>(living[0]?.id ?? 'father');
  const eventId = state.night?.eventId ?? 'calm';
  const evText = t.nightEvents[eventId];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-end justify-center p-4 pb-8">
      <div className="pointer-events-auto w-full max-w-xl border border-[#e2dec8]/20 bg-[#0f1411]/94 p-5 text-[#e8e5d8]">
        <h2 className="font-display text-3xl font-bold text-[#eeebe0]">{evText.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#b8bca9]">{evText.body}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#9ea395]">{t.chooseWatch}:</span>
          {living.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setWatchId(c.id)}
              className={`border px-2.5 py-1 text-xs ${
                watchId === c.id ? 'border-[#e29d47] bg-[#e29d47]/25 text-[#f0c581]' : 'border-[#e2dec8]/18 text-[#c9cbbd]'
              }`}
            >
              {t.crew[c.id].name} ({c.energy})
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onResolve(watchId, 'watch')}
            className="border border-[#e29d47] bg-[#e29d47] px-4 py-2.5 text-xs font-semibold text-[#101411]"
          >
            {t.nightActionWatch}
          </button>
          <button
            type="button"
            onClick={() => onResolve(watchId, 'lights_off')}
            className="border border-[#e2dec8]/25 bg-[#171d19] px-4 py-2.5 text-xs text-[#e8e5d8] hover:border-[#e29d47]"
          >
            {t.nightActionLightsOff}
          </button>
          <button
            type="button"
            onClick={() => onResolve(watchId, 'radio')}
            className="border border-[#e2dec8]/25 bg-[#171d19] px-4 py-2.5 text-xs text-[#e8e5d8] hover:border-[#e29d47]"
          >
            {t.nightActionRadio}
          </button>
          {(state.inventory.machete ?? 0) > 0 && (
            <button
              type="button"
              onClick={() => onResolve(watchId, 'barricade')}
              className="border border-[#6d8560] bg-[#1e261c] px-4 py-2.5 text-xs text-[#d6e6ce]"
            >
              {t.nightActionBarricade}
            </button>
          )}
          {state.van.fuel >= 8 && (
            <button
              type="button"
              onClick={() => onResolve(watchId, 'burn')}
              className="border border-[#d45d4c]/60 bg-[#211514] px-4 py-2.5 text-xs text-[#f0aba0] flex items-center justify-center gap-1.5"
            >
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              {t.nightActionBurn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
