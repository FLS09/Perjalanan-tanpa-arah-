import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnamorphicOverlay } from './components/AnamorphicOverlay';
import { ChronicleScreen } from './components/ChronicleScreen';
import { PauseSettingsModal } from './components/PauseSettingsModal';
import {
  CabinPanel,
  DriveJournalPanel,
  EvacHud,
  ExploreHud,
  NightWatchPanel,
  TopHudStrip,
  TrunkPrepPanel,
} from './components/PhasePanels';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import {
  CrewId,
  GRAPHICS_PRESETS,
  GraphicsSettings,
  ItemId,
  LOCATION_DEFS,
} from './data/gameData';
import { ProceduralAudio } from './engine/audio';
import { CarriedState, GameScene3D, ScenePrompt, TelemetryData } from './engine/scene3d';
import {
  addItem,
  advanceToNextDay,
  chooseTravelStop,
  clamp,
  createInitialState,
  enterDrivePhase,
  finalizeEvacuation,
  finishExploration,
  GameState,
  giveRation,
  killCrewMember,
  leaveCrewBehind,
  loadCrewIntoVan,
  performVanAction,
  resolveActiveEvent,
  resolveNightWatch,
  skipTravelStop,
  startExploration,
  toggleIsolate,
} from './engine/state';
import { Language, locales } from './i18n/locales';

function makeDefaultSettings(): GraphicsSettings {
  const isSmallOrTouch =
    typeof window !== 'undefined' &&
    (window.innerWidth < 900 || 'ontouchstart' in window || navigator.maxTouchPoints > 0);
  const preset = isSmallOrTouch ? 'low' : 'cinematic';
  return {
    preset,
    resolutionScale: GRAPHICS_PRESETS[preset].resolutionScale ?? 0.75,
    exposure: GRAPHICS_PRESETS[preset].exposure ?? 1.12,
    fov: 74,
    volumetricFog: GRAPHICS_PRESETS[preset].volumetricFog ?? 'high',
    aoMode: GRAPHICS_PRESETS[preset].aoMode ?? 'ssao',
    bokehFlare: GRAPHICS_PRESETS[preset].bokehFlare ?? true,
    filmGrain: GRAPHICS_PRESETS[preset].filmGrain ?? true,
    sporeDensity: GRAPHICS_PRESETS[preset].sporeDensity ?? 'high',
    volume: 0.65,
    muted: false,
    sensitivity: 1.0,
    touchMode: 'auto',
    showTelemetry: false,
  };
}

function cloneState(s: GameState): GameState {
  return {
    ...s,
    van: { ...s.van },
    crew: { ...s.crew },
    inventory: { ...s.inventory },
    travelChoices: [...s.travelChoices],
    logs: [...s.logs],
    triggeredMilestones: [...s.triggeredMilestones],
  };
}

export default function App() {
  const [lang, setLang] = useState<Language>('id');
  const [settings, setSettings] = useState<GraphicsSettings>(() => makeDefaultSettings());
  const [game, setGame] = useState<GameState>(() => createInitialState(Date.now() & 0xffff));
  const [modalMode, setModalMode] = useState<'none' | 'pause' | 'settings'>('none');
  const [introIdx, setIntroIdx] = useState(0);
  const [prompt, setPrompt] = useState<ScenePrompt | null>(null);
  const [carried, setCarried] = useState<CarriedState>({ crewId: null, items: [] });
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [petWarn, setPetWarn] = useState<'spore' | 'creature' | null>(null);
  const [synergyToast, setSynergyToast] = useState<string | null>(null);
  const [exploreStats, setExploreStats] = useState({
    noise: 0,
    battery: 100,
    crouched: false,
    lightOn: true,
  });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameScene3D | null>(null);
  const audioRef = useRef<ProceduralAudio | null>(null);
  const stateRef = useRef<GameState>(game);
  const langRef = useRef<Language>(lang);
  const evacTimerRef = useRef<number>(60);
  const lastWholeSecRef = useRef<number>(60);
  const toastTimerRef = useRef<number>(0);

  stateRef.current = game;
  langRef.current = lang;
  const t = locales[lang];

  const showToast = useCallback((msg: string) => {
    setSynergyToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setSynergyToast(null), 3800);
  }, []);

  const commitState = useCallback((mutator: (draft: GameState) => void) => {
    const next = cloneState(stateRef.current);
    mutator(next);
    stateRef.current = next;
    setGame(next);
    engineRef.current?.syncState(next);
    audioRef.current?.setPhase(next.phase, next.season === 'monsoon');
  }, []);

  // Detect touch device once
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768);
  }, []);

  // Mirror body dataset.state for accessibility/shell contract
  useEffect(() => {
    const ds =
      game.phase === 'title'
        ? 'title'
        : game.phase === 'chronicle'
          ? 'gameover'
          : modalMode === 'pause'
            ? 'paused'
            : 'playing';
    document.body.dataset.state = ds;
  }, [game.phase, modalMode]);

  // Mount Three.js engine & procedural audio ONCE
  useEffect(() => {
    if (!mountRef.current) return;
    const audio = new ProceduralAudio();
    audioRef.current = audio;

    const engine = new GameScene3D(mountRef.current, settings, audio, {
      onPromptChange: (p) => setPrompt(p),
      onCarriedChange: (c) => setCarried(c),
      onLoadItemToVan: (itemId) => {
        let ok = false;
        commitState((s) => {
          ok = addItem(s, itemId, 1);
        });
        return ok;
      },
      onLoadCrewToVan: (crewId) => {
        commitState((s) => loadCrewIntoVan(s, crewId));
      },
      onEvacDepart: () => {
        commitState((s) => finalizeEvacuation(s, 'early'));
      },
      onExploreLoot: (itemId) => {
        let ok = false;
        commitState((s) => {
          ok = addItem(s, itemId, 1);
          if (ok && s.exploration) {
            s.exploration.lootCollected.push(itemId);
          }
        });
        if (ok) {
          const dict = locales[langRef.current];
          showToast(dict.journalLog.exploredFound.replace('{item}', dict.items[itemId].name));
        }
        return ok;
      },
      onExploreSynergy: (synType) => {
        const cur = stateRef.current;
        const dict = locales[langRef.current];
        const exp = cur.exploration;
        if (!exp) return;
        const gear = exp.gear;
        const hasItem = (id: ItemId) => gear.includes(id) || (cur.inventory[id] ?? 0) > 0;
        const def = LOCATION_DEFS[exp.location];

        let success = false;
        if (synType === 'plank_door') {
          success = hasItem('machete');
        } else if (synType === 'cellar_hole') {
          success = hasItem('rope');
        } else if (synType === 'pos_survivor') {
          success = hasItem('map') || hasItem('coffee') || exp.bringPet;
        } else if (synType === 'river_draw') {
          success = true;
        }

        if (success) {
          commitState((s) => {
            def.synergyRewards.forEach((r) => addItem(s, r, 1));
            if (synType === 'pos_survivor') s.km += 10;
            if (s.exploration) s.exploration.synergyDone = true;
          });
          showToast(dict.synergy[synType].success);
        } else {
          showToast(dict.synergy[synType].fail);
        }
      },
      onExploreReturn: () => {
        commitState((s) => finishExploration(s));
      },
      onExploreHazard: (kind, amount) => {
        const dict = locales[langRef.current];
        commitState((s) => {
          const expId = s.exploration?.explorerId ?? 'father';
          const c = s.crew[expId];
          if (!c || c.status !== 'in_van') return;
          if (kind === 'spore') {
            const hasMask = (s.exploration?.gear.includes('mask') ?? false) || (s.inventory.mask ?? 0) > 0;
            c.spore = clamp(c.spore + (hasMask ? amount * 0.45 : amount), 0, 100);
          } else {
            c.health = clamp(c.health - amount, 0, 100);
            c.wounded = true;
            if (c.health <= 0) killCrewMember(s, expId, 'creature');
          }
        });
        showToast(kind === 'spore' ? dict.journalLog.sporeCloud : dict.journalLog.creatureHit);
      },
      onPetWarning: (kind) => setPetWarn(kind),
      onTelemetry: (data) => setTelemetry(data),
      onExploreStats: (noise, battery, crouched, lightOn) =>
        setExploreStats({ noise, battery, crouched, lightOn }),
    });
    engineRef.current = engine;

    // Support ?autostart=1 for instant entry into evacuation gameplay
    if (window.location.search.includes('autostart=1')) {
      const next = createInitialState(1337);
      next.phase = 'evac';
      evacTimerRef.current = 60;
      stateRef.current = next;
      setGame(next);
      engine.syncState(next);
    }

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      engine.dispose();
      audio.dispose();
      engineRef.current = null;
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push settings changes to engine & audio without remounting
  useEffect(() => {
    engineRef.current?.applySettings(settings);
    audioRef.current?.setVolume(settings.volume, settings.muted);
  }, [settings]);

  useEffect(() => {
    engineRef.current?.setPaused(modalMode !== 'none');
  }, [modalMode]);

  // Intro cutscene auto-advance
  useEffect(() => {
    if (game.phase !== 'intro' || modalMode !== 'none') return;
    engineRef.current?.setIntroStep(introIdx);
    if (introIdx === 0 || introIdx === 1) {
      audioRef.current?.playKentongan();
    }
    const timer = window.setTimeout(() => {
      if (introIdx < t.introLines.length - 1) {
        setIntroIdx((i) => i + 1);
      } else {
        evacTimerRef.current = 60;
        lastWholeSecRef.current = 60;
        commitState((s) => {
          s.phase = 'evac';
          s.evacTimer = 60;
        });
      }
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [game.phase, introIdx, modalMode, t.introLines.length, commitState]);

  // 60-Second Evacuation Countdown
  useEffect(() => {
    if (game.phase !== 'evac' || modalMode !== 'none') return;
    const id = window.setInterval(() => {
      evacTimerRef.current = Math.max(0, evacTimerRef.current - 0.25);
      const sec = Math.ceil(evacTimerRef.current);
      if (sec !== lastWholeSecRef.current) {
        lastWholeSecRef.current = sec;
        engineRef.current?.setEvacUrgent(sec <= 10);
        audioRef.current?.playClockTick(sec <= 10);
        setGame((prev) => ({ ...prev, evacTimer: evacTimerRef.current }));
        stateRef.current.evacTimer = evacTimerRef.current;
      }
      if (evacTimerRef.current <= 0) {
        window.clearInterval(id);
        engineRef.current?.setEvacUrgent(false);
        commitState((s) => finalizeEvacuation(s, 'timeout'));
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [game.phase, modalMode, commitState]);

  const handleStartNew = useCallback((skipIntro = false) => {
    audioRef.current?.unlock();
    audioRef.current?.playUiConfirm();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setModalMode('none');
    setIntroIdx(0);
    evacTimerRef.current = 60;
    lastWholeSecRef.current = 60;
    const fresh = createInitialState(Date.now() & 0xffff);
    fresh.phase = skipIntro ? 'evac' : 'intro';
    stateRef.current = fresh;
    setGame(fresh);
    engineRef.current?.syncState(fresh);
    audioRef.current?.setPhase(fresh.phase, true);
  }, []);

  const handleSkipIntro = useCallback(() => {
    audioRef.current?.unlock();
    evacTimerRef.current = 60;
    lastWholeSecRef.current = 60;
    commitState((s) => {
      s.phase = 'evac';
      s.evacTimer = 60;
    });
  }, [commitState]);

  const handleToTitle = useCallback(() => {
    setModalMode('none');
    const fresh = createInitialState(Date.now() & 0xffff);
    stateRef.current = fresh;
    setGame(fresh);
    engineRef.current?.syncState(fresh);
    audioRef.current?.setPhase('title', true);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (game.phase === 'title' && modalMode === 'none' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleStartNew(false);
        return;
      }
      if ((e.code === 'Escape' || e.code === 'KeyP') && game.phase !== 'title' && game.phase !== 'chronicle') {
        e.preventDefault();
        setModalMode((prev) => (prev === 'pause' ? 'none' : 'pause'));
        return;
      }
      if (e.code === 'KeyM') {
        setSettings((prev) => ({ ...prev, muted: !prev.muted }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game.phase, modalMode, handleStartNew]);

  const showTouch =
    (game.phase === 'evac' || game.phase === 'explore') &&
    modalMode === 'none' &&
    (settings.touchMode === 'on' || (settings.touchMode === 'auto' && isTouchDevice));

  const cinematicBarsActive =
    game.phase === 'intro' || game.phase === 'chronicle';

  const touchActionLabel = prompt
    ? prompt.kind === 'van_trunk'
      ? t.actLoadVan
      : prompt.kind === 'van_driver'
        ? t.actDepart
        : prompt.kind === 'return_van'
          ? t.actReturnVan
          : prompt.kind === 'crew'
            ? t.actCarry
            : prompt.kind === 'synergy'
              ? t.actUseSynergy
              : t.actTake
    : null;

  const dangerVignette =
    game.phase === 'evac' && game.evacTimer <= 10
      ? 1 - game.evacTimer / 10
      : game.phase === 'explore'
        ? Math.min(0.85, (game.crew[game.exploration?.explorerId ?? 'father'].spore / 100) * 0.7)
        : 0;

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#0e120f] ${
        settings.resolutionScale < 0.9 ? 'canvas-pixelated' : ''
      }`}
    >
      {/* Dedicated WebGL container outside sibling React HUD overlays */}
      <div
        ref={mountRef}
        data-testid="game-canvas-mount"
        className="fixed inset-0 z-0"
      />

      {/* Lightweight Anamorphic Cinematic Overlay */}
      <AnamorphicOverlay
        activeBars={cinematicBarsActive}
        bokehFlare={settings.bokehFlare}
        filmGrain={settings.filmGrain}
        subtitle={game.phase === 'intro' ? t.introLines[introIdx] : null}
        skipLabel={t.skip}
        onSkip={game.phase === 'intro' ? handleSkipIntro : undefined}
        vignetteDanger={dangerVignette}
      />

      {/* Title Screen */}
      {game.phase === 'title' && modalMode === 'none' && (
        <TitleScreen
          t={t}
          lang={lang}
          onChangeLang={setLang}
          onStart={() => handleStartNew(false)}
          onOpenSettings={() => setModalMode('settings')}
        />
      )}

      {/* Active Phase Top Strip */}
      {game.phase !== 'title' && game.phase !== 'intro' && game.phase !== 'chronicle' && (
        <TopHudStrip
          t={t}
          state={game}
          telemetry={telemetry}
          showTelemetry={settings.showTelemetry}
          onPause={() => setModalMode('pause')}
        />
      )}

      {/* Phase 1: 60s Evacuation */}
      {game.phase === 'evac' && modalMode === 'none' && (
        <EvacHud
          t={t}
          state={game}
          prompt={prompt}
          carried={carried}
          onInteract={() => engineRef.current?.triggerInteract()}
          onDepart={() => commitState((s) => finalizeEvacuation(s, 'early'))}
        />
      )}

      {/* Phase 2: Morning Cabin */}
      {game.phase === 'cabin' && modalMode === 'none' && (
        <CabinPanel
          t={t}
          state={game}
          onRation={(crewId, kind) => {
            audioRef.current?.playPickup();
            commitState((s) => {
              giveRation(s, crewId, kind);
            });
          }}
          onVanAction={(kind) => {
            audioRef.current?.playUiConfirm();
            commitState((s) => {
              performVanAction(s, kind);
            });
          }}
          onIsolate={(crewId) => {
            audioRef.current?.playClick();
            commitState((s) => {
              toggleIsolate(s, crewId);
            });
          }}
          onLeaveMember={(crewId) => {
            audioRef.current?.playCough();
            commitState((s) => {
              leaveCrewBehind(s, crewId);
            });
          }}
          onResolveEvent={(choice) => {
            audioRef.current?.playUiConfirm();
            commitState((s) => {
              resolveActiveEvent(s, choice);
            });
          }}
          onContinueDrive={() => {
            audioRef.current?.playUiConfirm();
            commitState((s) => enterDrivePhase(s));
          }}
        />
      )}

      {/* Phase 3: Drive & Travel Journal */}
      {game.phase === 'drive' && modalMode === 'none' && (
        <DriveJournalPanel
          t={t}
          state={game}
          onSelectStop={(id) => {
            audioRef.current?.playUiConfirm();
            commitState((s) => {
              chooseTravelStop(s, id);
            });
          }}
          onSkip={() => {
            audioRef.current?.playClick();
            commitState((s) => skipTravelStop(s));
          }}
        />
      )}

      {/* Phase 4a: Trunk Loadout */}
      {game.phase === 'trunk' && modalMode === 'none' && (
        <TrunkPrepPanel
          t={t}
          state={game}
          onLaunch={(explorerId, gear, bringPet) => {
            audioRef.current?.playUiConfirm();
            commitState((s) => {
              startExploration(s, explorerId, gear, bringPet);
            });
          }}
          onSkip={() => {
            audioRef.current?.playClick();
            commitState((s) => finishExploration(s));
          }}
        />
      )}

      {/* Phase 4b: 3D Exploration */}
      {game.phase === 'explore' && modalMode === 'none' && (
        <ExploreHud
          t={t}
          state={game}
          prompt={prompt}
          noise={exploreStats.noise}
          battery={exploreStats.battery}
          crouched={exploreStats.crouched}
          lightOn={exploreStats.lightOn}
          petWarn={petWarn}
          synergyToast={synergyToast}
          onInteract={() => engineRef.current?.triggerInteract()}
          onReturn={() => commitState((s) => finishExploration(s))}
        />
      )}

      {/* Phase 5: Night Watch */}
      {game.phase === 'night' && modalMode === 'none' && (
        <NightWatchPanel
          t={t}
          state={game}
          onResolve={(watchId: CrewId, choice) => {
            audioRef.current?.playUiConfirm();
            commitState((s) => {
              resolveNightWatch(s, watchId, choice);
              advanceToNextDay(s);
            });
          }}
        />
      )}

      {/* Ending Chronicle */}
      {game.phase === 'chronicle' && (
        <ChronicleScreen
          t={t}
          state={game}
          onPlayAgain={() => handleStartNew(true)}
        />
      )}

      {/* Mobile Touch Controls */}
      <TouchControls
        t={t}
        visible={showTouch}
        crouched={exploreStats.crouched}
        lightOn={exploreStats.lightOn}
        actionLabel={touchActionLabel}
        showDrop={game.phase === 'evac' && (Boolean(carried.crewId) || carried.items.length > 0)}
        onMove={(x, y) => engineRef.current?.setTouchInput(x, y)}
        onLook={(dx, dy) => engineRef.current?.addTouchLook(dx, dy)}
        onAction={() => engineRef.current?.triggerInteract()}
        onDrop={() => engineRef.current?.dropCarried()}
        onToggleCrouch={() => engineRef.current?.toggleCrouch()}
        onToggleLight={() => engineRef.current?.toggleFlashlight()}
      />

      {/* Pause / Settings Modal */}
      {modalMode !== 'none' && (
        <PauseSettingsModal
          t={t}
          mode={modalMode}
          lang={lang}
          settings={settings}
          onChangeLang={setLang}
          onChangeSettings={setSettings}
          onResume={() => setModalMode('none')}
          onRestart={() => handleStartNew(true)}
          onToTitle={handleToTitle}
        />
      )}
    </div>
  );
}
