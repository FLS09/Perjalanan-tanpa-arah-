import {
  CREW_DEFS,
  CrewId,
  GamePhase,
  ITEM_DEFS,
  ItemId,
  LOCATION_DEFS,
  LocationType,
  Season,
} from '../data/gameData';

export type DeathCause =
  | 'spore'
  | 'starvation'
  | 'wounds'
  | 'creature'
  | 'abandoned'
  | 'evac_left'
  | 'fuel_stranded';

export type CrewStatus = 'home' | 'in_van' | 'missing' | 'dead' | 'left_behind';

export interface CrewState {
  id: CrewId;
  status: CrewStatus;
  health: number; // 0-100
  hunger: number; // 0-100 (100 = full)
  thirst: number; // 0-100 (100 = hydrated)
  energy: number; // 0-4
  morale: number; // 0-100
  spore: number; // 0-100
  wounded: boolean;
  fever: boolean;
  grieving: boolean;
  isolated: boolean;
  deathCause?: DeathCause;
  deathDay?: number;
}

export interface VanState {
  fuel: number; // 0-100
  engine: number; // 0-100
  tires: number; // 0-100
  seal: number; // 0-100
  overgrowth: number; // 0-1 visual moss/vine progress
  hasPhotoMemento: boolean;
}

export interface TravelChoice {
  id: string;
  location: LocationType;
  hintIndex: number;
  fuelCost: number;
  energyCost: number;
  danger: 1 | 2 | 3;
}

export interface ActiveEvent {
  kind: 'milestone' | 'missing_return' | 'night_result';
  id: string;
  missingCrewId?: CrewId;
  missingInfected?: boolean;
  nightEventId?: string;
  resultTextKey?: string;
  rawBody?: string;
}

export interface LogEntry {
  day: number;
  key: string;
  params?: Record<string, string | number>;
}

export interface ExplorationSetup {
  explorerId: CrewId;
  gear: ItemId[]; // max 2 non-pet items
  bringPet: boolean;
  location: LocationType;
  lootCollected: ItemId[];
  synergyDone: boolean;
}

export interface NightState {
  eventId: 'knock' | 'stalker' | 'rain_leak' | 'calm' | 'stray_radio';
  watchId: CrewId;
  resolved: boolean;
  resultSummaryKey?: string;
}

export interface GameState {
  phase: GamePhase;
  day: number;
  km: number;
  season: Season;
  stopsVisited: number;
  evacTimer: number; // 60 -> 0
  van: VanState;
  crew: Record<CrewId, CrewState>;
  inventory: Partial<Record<ItemId, number>>;
  travelChoices: TravelChoice[];
  currentLocation: LocationType | null;
  exploration: ExplorationSetup | null;
  night: NightState | null;
  activeEvent: ActiveEvent | null;
  triggeredMilestones: string[];
  missingReturnUsed: boolean;
  logs: LogEntry[];
  chronicleQuoteIndex: number;
  rngSeed: number;
  evacEndedReason?: 'early' | 'timeout';
  lastFedDay: Record<CrewId, { food: boolean; water: boolean }>;
}

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

// Seeded deterministic PRNG (Mulberry32)
export function nextRandom(state: GameState): number {
  let t = (state.rngSeed + 0x6d2b79f5) | 0;
  state.rngSeed = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function createInitialState(seed = 1337): GameState {
  const crew: Record<CrewId, CrewState> = {} as Record<CrewId, CrewState>;
  (Object.keys(CREW_DEFS) as CrewId[]).forEach((id) => {
    const def = CREW_DEFS[id];
    crew[id] = {
      id,
      status: id === 'father' ? 'in_van' : 'home',
      health: def.baseHealth,
      hunger: 88,
      thirst: 86,
      energy: 4,
      morale: 78,
      spore: 0,
      wounded: false,
      fever: false,
      grieving: false,
      isolated: false,
    };
  });

  return {
    phase: 'title',
    day: 1,
    km: 0,
    season: 'monsoon',
    stopsVisited: 0,
    evacTimer: 60,
    van: {
      fuel: 15, // emergency reserve so beginners always reach Day 1+
      engine: 82,
      tires: 85,
      seal: 78,
      overgrowth: 0.05,
      hasPhotoMemento: false,
    },
    crew,
    inventory: {
      water: 1,
      food: 1,
      flashlight: 1,
    },
    travelChoices: [],
    currentLocation: null,
    exploration: null,
    night: null,
    activeEvent: null,
    triggeredMilestones: [],
    missingReturnUsed: false,
    logs: [],
    chronicleQuoteIndex: Math.abs(seed) % 3,
    rngSeed: seed,
    lastFedDay: {
      father: { food: false, water: false },
      mother: { food: false, water: false },
      teen: { food: false, water: false },
      child: { food: false, water: false },
      elder: { food: false, water: false },
      pet: { food: false, water: false },
    },
  };
}

export function getLivingHumanCrew(state: GameState): CrewState[] {
  return (['father', 'mother', 'teen', 'child', 'elder'] as CrewId[])
    .map((id) => state.crew[id])
    .filter((c) => c.status === 'in_van');
}

export function getLivingCrewIds(state: GameState): CrewId[] {
  return (Object.keys(CREW_DEFS) as CrewId[]).filter((id) => state.crew[id].status === 'in_van');
}

export function hasActiveTrait(state: GameState, id: CrewId): boolean {
  const c = state.crew[id];
  return c.status === 'in_van' && c.health > 0;
}

/**
 * Van Capacity Dilemma:
 * Base trunk = 10 slots.
 * Each empty human passenger seat (out of 4: mother, teen, child, elder) grants +3 slots!
 * Alone (father only) = 10 + 4*3 = 22 slots.
 */
export function getTrunkCapacity(state: GameState): number {
  const passengerIds: CrewId[] = ['mother', 'teen', 'child', 'elder'];
  const occupied = passengerIds.filter((id) => state.crew[id].status === 'in_van').length;
  const emptySeats = Math.max(0, 4 - occupied);
  return 10 + emptySeats * 3;
}

export function getUsedTrunkSlots(state: GameState): number {
  let used = 0;
  for (const [id, count] of Object.entries(state.inventory)) {
    const qty = Math.max(0, Math.floor(count ?? 0));
    const def = ITEM_DEFS[id as ItemId];
    if (def && qty > 0) used += def.slots * qty;
  }
  return used;
}

export function canAddItem(state: GameState, itemId: ItemId): boolean {
  const def = ITEM_DEFS[itemId];
  return getUsedTrunkSlots(state) + def.slots <= getTrunkCapacity(state);
}

export function addItem(state: GameState, itemId: ItemId, qty = 1): boolean {
  if (itemId === 'fuel') {
    state.van.fuel = clamp(state.van.fuel + 22 * qty, 0, 100);
    // Also allow keeping a spare jerrycan in inventory if room
    if (canAddItem(state, itemId)) {
      state.inventory[itemId] = (state.inventory[itemId] ?? 0) + qty;
    }
    return true;
  }
  let added = false;
  for (let i = 0; i < qty; i++) {
    if (canAddItem(state, itemId)) {
      state.inventory[itemId] = (state.inventory[itemId] ?? 0) + 1;
      added = true;
    }
  }
  return added;
}

export function removeItem(state: GameState, itemId: ItemId, qty = 1): boolean {
  const cur = state.inventory[itemId] ?? 0;
  if (cur < qty) return false;
  const next = cur - qty;
  if (next <= 0) delete state.inventory[itemId];
  else state.inventory[itemId] = next;
  return true;
}

export function getSporeStage(spore: number): 0 | 1 | 2 | 3 {
  const s = clamp(spore, 0, 100);
  if (s <= 0) return 0;
  if (s < 40) return 1;
  if (s < 75) return 2;
  return 3;
}

export function addLog(state: GameState, key: string, params?: Record<string, string | number>): void {
  state.logs.unshift({ day: state.day, key, params });
  if (state.logs.length > 40) state.logs.pop();
}

export function finalizeEvacuation(state: GameState, reason: 'early' | 'timeout'): void {
  state.evacEndedReason = reason;
  const saved: CrewId[] = [];
  const missed: CrewId[] = [];

  (Object.keys(CREW_DEFS) as CrewId[]).forEach((id) => {
    if (id === 'father') return;
    if (state.crew[id].status === 'in_van') {
      saved.push(id);
      addLog(state, 'evacSaved', { name: id });
    } else if (state.crew[id].status === 'home') {
      state.crew[id].status = 'missing';
      missed.push(id);
      addLog(state, 'evacMissed', { name: id });
    }
  });

  // Ensure minimum 15% emergency fuel
  if (state.van.fuel < 15) state.van.fuel = 15;

  // If child left behind, grief debuff across cabin
  if (state.crew.child.status === 'missing') {
    getLivingHumanCrew(state).forEach((c) => {
      c.grieving = true;
      c.morale = clamp(c.morale - 22, 0, 100);
    });
  }

  // Slight scratch on father if time expired
  if (reason === 'timeout') {
    state.crew.father.health = clamp(state.crew.father.health - 8, 10, 100);
    state.crew.father.wounded = true;
  }

  state.phase = 'cabin';
  addLog(state, 'dayStart', { day: state.day, season: state.season });
}

export function loadCrewIntoVan(state: GameState, crewId: CrewId): void {
  if (state.crew[crewId].status !== 'home') return;
  state.crew[crewId].status = 'in_van';
  // Enforce trunk capacity shrink gracefully if needed (keep priority supplies)
  while (getUsedTrunkSlots(state) > getTrunkCapacity(state)) {
    const keys = Object.keys(state.inventory) as ItemId[];
    if (keys.length === 0) break;
    removeItem(state, keys[keys.length - 1], 1);
  }
}

export function giveRation(
  state: GameState,
  crewId: CrewId,
  action: 'water' | 'food' | 'antifungal' | 'firstaid' | 'coffee',
): { ok: boolean; noteKey?: string } {
  const c = state.crew[crewId];
  if (!c || c.status !== 'in_van') return { ok: false };

  const hasMother = hasActiveTrait(state, 'mother');
  const hasElder = hasActiveTrait(state, 'elder');
  const hasPet = hasActiveTrait(state, 'pet');
  const def = CREW_DEFS[crewId];

  if (action === 'water') {
    if (!removeItem(state, 'water', 1)) return { ok: false };
    const bonus = def.rationScale <= 0.5 ? 58 : 42;
    c.thirst = clamp(c.thirst + bonus, 0, 100);
    c.energy = clamp(c.energy + (c.thirst > 70 ? 1 : 0), 0, 4);
    state.lastFedDay[crewId].water = true;
    return { ok: true };
  }

  if (action === 'food') {
    if (!removeItem(state, 'food', 1)) return { ok: false };
    // Chance of moldy food if neither elder nor pet checks it
    const moldChance = hasElder || hasPet ? 0.0 : 0.12 + state.day * 0.008;
    const isMoldy = nextRandom(state) < Math.min(0.32, moldChance);
    const bonus = def.rationScale <= 0.5 ? 60 : 44;
    c.hunger = clamp(c.hunger + (isMoldy ? bonus * 0.45 : bonus), 0, 100);
    c.morale = clamp(c.morale + (isMoldy ? -8 : 6), 0, 100);
    if (isMoldy) {
      c.spore = clamp(c.spore + 14, 0, 100);
      addLog(state, 'foodSpoiled');
      return { ok: true, noteKey: 'foodSpoiled' };
    }
    state.lastFedDay[crewId].food = true;
    return { ok: true };
  }

  if (action === 'antifungal') {
    if (!removeItem(state, 'antifungal', 1)) return { ok: false };
    // Never cures to 0% once infected, only pushes back and slows
    const reduction = hasMother ? 28 : 18;
    if (c.spore > 0) {
      c.spore = clamp(c.spore - reduction, 5, 100);
    }
    c.fever = false;
    c.health = clamp(c.health + (hasMother ? 12 : 6), 0, 100);
    return { ok: true };
  }

  if (action === 'firstaid') {
    if (!removeItem(state, 'firstaid', 1)) return { ok: false };
    c.wounded = false;
    c.health = clamp(c.health + (hasMother ? 34 : 22), 0, 100);
    return { ok: true };
  }

  if (action === 'coffee') {
    if (!removeItem(state, 'coffee', 1)) return { ok: false };
    getLivingHumanCrew(state).forEach((m) => {
      m.morale = clamp(m.morale + 16, 0, 100);
      m.grieving = false;
    });
    return { ok: true };
  }

  return { ok: false };
}

export function performVanAction(
  state: GameState,
  action: 'patch_seal' | 'repair_engine' | 'change_tire' | 'boil_water',
): boolean {
  const hasTeen = hasActiveTrait(state, 'teen');
  if (action === 'patch_seal') {
    if (!removeItem(state, 'tarp', 1)) return false;
    state.van.seal = clamp(state.van.seal + (hasTeen ? 42 : 30), 0, 100);
    addLog(state, 'sealPatched');
    return true;
  }
  if (action === 'repair_engine') {
    if (!removeItem(state, 'tools', 1)) return false;
    state.van.engine = clamp(state.van.engine + (hasTeen ? 45 : 28), 0, 100);
    addLog(state, 'engineFixed');
    return true;
  }
  if (action === 'change_tire') {
    if (!removeItem(state, 'tire', 1)) return false;
    state.van.tires = clamp(state.van.tires + (hasTeen ? 55 : 40), 0, 100);
    addLog(state, 'tireFixed');
    return true;
  }
  if (action === 'boil_water') {
    if ((state.inventory.raw_water ?? 0) < 1 || (state.inventory.lighter ?? 0) < 1) return false;
    removeItem(state, 'raw_water', 1);
    addItem(state, 'water', 1);
    addLog(state, 'waterBoiled');
    return true;
  }
  return false;
}

export function toggleIsolate(state: GameState, crewId: CrewId): boolean {
  const c = state.crew[crewId];
  if (!c || c.status !== 'in_van' || c.id === 'father' || c.id === 'pet') return false;
  if (c.isolated) {
    c.isolated = false;
    return true;
  }
  if (!removeItem(state, 'tarp', 1)) return false;
  c.isolated = true;
  c.morale = clamp(c.morale - 12, 0, 100);
  addLog(state, 'isolatedNote', { name: crewId });
  return true;
}

export function leaveCrewBehind(state: GameState, crewId: CrewId): boolean {
  const c = state.crew[crewId];
  if (!c || c.status !== 'in_van' || c.id === 'father') return false;
  c.status = 'left_behind';
  c.deathCause = 'abandoned';
  c.deathDay = state.day;
  getLivingHumanCrew(state).forEach((m) => {
    m.morale = clamp(m.morale - 18, 0, 100);
    m.grieving = true;
  });
  addLog(state, 'memberLeft', { name: crewId });
  return true;
}

export function generateTravelChoices(state: GameState): TravelChoice[] {
  const allTypes: LocationType[] = ['warung', 'spbu', 'puskesmas', 'house', 'posronda', 'bridge'];
  const pool = [...allTypes];
  const picked: LocationType[] = [];
  const count = nextRandom(state) > 0.35 ? 3 : 2;
  const hasElder = hasActiveTrait(state, 'elder');

  while (picked.length < count && pool.length > 0) {
    const idx = Math.floor(nextRandom(state) * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }

  // Ensure fuel stop appears if fuel is getting tight
  if (state.van.fuel < 30 && !picked.includes('spbu')) {
    picked[0] = 'spbu';
  }

  return picked.map((loc, i) => {
    const def = LOCATION_DEFS[loc];
    const fuelDiscount = hasElder ? 0.72 : 1.0;
    const fuelCost = Math.max(4, Math.round((def.baseFuelCost + Math.floor(nextRandom(state) * 4)) * fuelDiscount));
    return {
      id: `stop_${state.day}_${i}_${loc}`,
      location: loc,
      hintIndex: Math.floor(nextRandom(state) * 3),
      fuelCost,
      energyCost: def.baseEnergyCost,
      danger: def.danger,
    };
  });
}

export function enterDrivePhase(state: GameState): void {
  state.travelChoices = generateTravelChoices(state);
  state.phase = 'drive';
}

export function chooseTravelStop(state: GameState, choiceId: string): boolean {
  const choice = state.travelChoices.find((c) => c.id === choiceId);
  if (!choice) return false;
  if (state.van.fuel < choice.fuelCost) return false;

  state.van.fuel = clamp(state.van.fuel - choice.fuelCost, 0, 100);
  state.km += Math.round(choice.fuelCost * 1.8 + 4);
  state.van.engine = clamp(state.van.engine - (state.season === 'dry' ? 5 : 2), 0, 100);
  state.van.tires = clamp(state.van.tires - 3, 0, 100);
  state.currentLocation = choice.location;
  state.phase = 'trunk';
  return true;
}

export function skipTravelStop(state: GameState): void {
  const hasElder = hasActiveTrait(state, 'elder');
  const fuelBurn = hasElder ? 10 : 14;
  state.van.fuel = clamp(state.van.fuel - fuelBurn, 0, 100);
  state.km += 24;
  state.van.engine = clamp(state.van.engine - (state.season === 'dry' ? 6 : 3), 0, 100);
  if (state.van.fuel <= 0) {
    // Stranded in spore zone! Trigger harsh chronicle or night watch with high leak
    state.van.seal = clamp(state.van.seal - 18, 0, 100);
    if (getLivingHumanCrew(state).length > 0 && state.van.engine <= 5) {
      triggerEndChronicle(state, 'fuel_stranded');
      return;
    }
  }
  enterNightPhase(state);
}

export function startExploration(
  state: GameState,
  explorerId: CrewId,
  gear: ItemId[],
  bringPet: boolean,
): boolean {
  const explorer = state.crew[explorerId];
  if (!explorer || explorer.status !== 'in_van' || explorer.energy < 2 || !state.currentLocation) {
    return false;
  }
  const hasTeen = explorerId === 'teen';
  const energyCost = hasTeen ? 1 : LOCATION_DEFS[state.currentLocation].baseEnergyCost;
  explorer.energy = clamp(explorer.energy - energyCost, 0, 4);

  const selectedGear = gear.slice(0, bringPet ? 1 : 2);
  state.exploration = {
    explorerId,
    gear: selectedGear,
    bringPet: bringPet && hasActiveTrait(state, 'pet'),
    location: state.currentLocation,
    lootCollected: [],
    synergyDone: false,
  };
  state.stopsVisited += 1;
  state.phase = 'explore';
  return true;
}

export function finishExploration(state: GameState): void {
  if (!state.exploration) {
    enterNightPhase(state);
    return;
  }
  const exp = state.exploration;
  const explorer = state.crew[exp.explorerId];
  if (explorer && explorer.status === 'in_van') {
    explorer.hunger = clamp(explorer.hunger - 12, 0, 100);
    explorer.thirst = clamp(explorer.thirst - 14, 0, 100);
    if (explorer.health <= 0) {
      killCrewMember(state, exp.explorerId, 'creature');
    }
  }
  state.exploration = null;
  enterNightPhase(state);
}

export function enterNightPhase(state: GameState): void {
  const eventIds: NightState['eventId'][] = ['knock', 'stalker', 'rain_leak', 'calm', 'stray_radio'];
  const eventId = eventIds[Math.floor(nextRandom(state) * eventIds.length)];
  const living = getLivingHumanCrew(state);
  state.night = {
    eventId,
    watchId: living[0]?.id ?? 'father',
    resolved: false,
  };
  state.phase = 'night';
}

export function resolveNightWatch(
  state: GameState,
  watchId: CrewId,
  choice: 'watch' | 'lights_off' | 'radio' | 'barricade' | 'burn',
): string {
  const watcher = state.crew[watchId];
  if (watcher && watcher.status === 'in_van') {
    watcher.energy = clamp(watcher.energy - 1, 0, 4);
  }
  const eventId = state.night?.eventId ?? 'calm';
  let resultKey = 'calm';

  if (choice === 'lights_off') {
    getLivingHumanCrew(state).forEach((c) => {
      c.morale = clamp(c.morale - 4, 0, 100);
    });
    if (eventId === 'stalker') {
      state.van.seal = clamp(state.van.seal - 4, 0, 100);
    }
    resultKey = 'lights_off';
  } else if (choice === 'radio') {
    if (nextRandom(state) < 0.55) {
      state.km += 10;
      addItem(state, 'water', 1);
      resultKey = 'radio_good';
    } else {
      state.van.seal = clamp(state.van.seal - 10, 0, 100);
      resultKey = 'radio_bad';
    }
  } else if (choice === 'barricade' && (state.inventory.machete ?? 0) > 0) {
    state.van.seal = clamp(state.van.seal + 6, 0, 100);
    resultKey = 'barricade_ok';
  } else if (choice === 'burn' && state.van.fuel >= 8) {
    state.van.fuel = clamp(state.van.fuel - 8, 0, 100);
    getLivingHumanCrew(state).forEach((c) => {
      c.spore = clamp(c.spore - 6, 0, 100);
    });
    resultKey = 'burn_ok';
  } else {
    // default watch
    if (eventId === 'rain_leak') {
      state.van.seal = clamp(state.van.seal - 10, 0, 100);
    } else if (eventId === 'stalker') {
      const hasPet = hasActiveTrait(state, 'pet');
      if (!hasPet && watcher) {
        watcher.health = clamp(watcher.health - 12, 0, 100);
        watcher.wounded = true;
      }
    }
    resultKey = 'watch_ok';
  }

  if (state.night) {
    state.night.watchId = watchId;
    state.night.resolved = true;
    state.night.resultSummaryKey = resultKey;
  }
  return resultKey;
}

export function advanceToNextDay(state: GameState): void {
  state.day += 1;
  // Alternate season every 5 days
  state.season = Math.floor((state.day - 1) / 5) % 2 === 0 ? 'monsoon' : 'dry';

  // World degeneration: moss & overgrowth slowly climb up the van
  state.van.overgrowth = clamp(state.van.overgrowth + (state.season === 'monsoon' ? 0.055 : 0.02), 0, 1);

  // Weather effects
  if (state.season === 'monsoon') {
    if (nextRandom(state) < 0.45 && canAddItem(state, 'water')) {
      addItem(state, 'water', 1);
      addLog(state, 'rainCollected');
    }
    state.van.seal = clamp(state.van.seal - 4, 0, 100);
  } else {
    if (nextRandom(state) < 0.35) {
      state.van.engine = clamp(state.van.engine - 6, 0, 100);
      addLog(state, 'overheat');
    }
  }

  // Cabin seal spore leak
  const sealLeak = Math.max(0, 100 - state.van.seal);
  const seasonSporeMult = state.season === 'monsoon' ? 1.35 : 0.8;
  let cabinLeakGain = 0;
  if (sealLeak > 15) {
    cabinLeakGain = ((sealLeak - 15) / 14) * seasonSporeMult;
    addLog(state, 'sporeSpread');
  }

  // Check if any un-isolated Stage 3 crew infects the cabin
  const infectious = getLivingHumanCrew(state).some((c) => getSporeStage(c.spore) === 3 && !c.isolated);
  const hasChild = hasActiveTrait(state, 'child');

  (Object.keys(CREW_DEFS) as CrewId[]).forEach((id) => {
    const c = state.crew[id];
    if (c.status !== 'in_van') return;
    const def = CREW_DEFS[id];

    // Daily hunger / thirst drain
    const hungerDrain = Math.round((state.day > 10 ? 22 : 18) * def.rationScale);
    const thirstDrain = Math.round((state.season === 'dry' ? 28 : 20) * def.rationScale + (c.spore > 0 ? 6 : 0));
    c.hunger = clamp(c.hunger - hungerDrain, 0, 100);
    c.thirst = clamp(c.thirst - thirstDrain, 0, 100);

    // Rest energy recovery
    const restGain = c.hunger > 25 && c.thirst > 25 ? 2 : 1;
    c.energy = clamp(c.energy + restGain, 0, 4);

    // Morale shift
    if (hasChild && id !== 'pet') {
      c.morale = clamp(c.morale + 5, 0, 100);
    }
    if (c.grieving) {
      c.morale = clamp(c.morale - 6, 0, 100);
    }

    // Spore progression (incurable once > 0)
    const stageBefore = getSporeStage(c.spore);
    const incomingSpore =
      cabinLeakGain * (c.isolated ? 0.45 : 1) +
      (infectious && !c.isolated ? 8 : 0) +
      (c.spore > 0 ? 6 * seasonSporeMult : 0);
    if (incomingSpore > 0) {
      c.spore = clamp(c.spore + incomingSpore, 0, 100);
    }
    const stageAfter = getSporeStage(c.spore);
    if (stageAfter === 1 && stageBefore === 0) addLog(state, 'coughNotice', { name: id });
    if (stageAfter >= 2) {
      c.fever = true;
      c.health = clamp(c.health - (stageAfter === 3 ? 16 : 6), 0, 100);
      if (stageAfter === 2 && stageBefore < 2) addLog(state, 'deliriumNotice', { name: id });
    }

    // Starvation / dehydration / wounds
    if (c.hunger <= 0 || c.thirst <= 0) {
      c.health = clamp(c.health - 18, 0, 100);
      if (c.health <= 0) killCrewMember(state, id, 'starvation');
    } else if (c.wounded) {
      c.health = clamp(c.health - 7, 0, 100);
      if (c.health <= 0) killCrewMember(state, id, 'wounds');
    }

    if (c.spore >= 100 && c.status === 'in_van') {
      killCrewMember(state, id, 'spore');
    }

    // Reset daily fed tracker
    state.lastFedDay[id] = { food: false, water: false };
  });

  addLog(state, 'dayStart', { day: state.day, season: state.season });

  // Check total wipeout
  if (getLivingHumanCrew(state).length === 0) {
    triggerEndChronicle(state, 'spore');
    return;
  }

  // Trigger emotional milestones or eerie missing-crew return
  state.activeEvent = pickMorningEvent(state);
  state.phase = 'cabin';
}

function pickMorningEvent(state: GameState): ActiveEvent | null {
  if (state.day === 2 && !state.triggeredMilestones.includes('old_photo')) {
    state.triggeredMilestones.push('old_photo');
    return { kind: 'milestone', id: 'old_photo' };
  }
  if (state.day === 4 && hasActiveTrait(state, 'child') && !state.triggeredMilestones.includes('birthday')) {
    state.triggeredMilestones.push('birthday');
    return { kind: 'milestone', id: 'birthday' };
  }
  if (state.day === 6 && !state.triggeredMilestones.includes('radio_voice')) {
    state.triggeredMilestones.push('radio_voice');
    return { kind: 'milestone', id: 'radio_voice' };
  }
  if (state.day === 8 && state.season === 'monsoon' && !state.triggeredMilestones.includes('rainy_quiet')) {
    state.triggeredMilestones.push('rainy_quiet');
    return { kind: 'milestone', id: 'rainy_quiet' };
  }
  // Eerie missing-crew encounter once between day 3 and 7
  if (!state.missingReturnUsed && state.day >= 3) {
    const missing = (['mother', 'teen', 'child', 'elder'] as CrewId[]).filter(
      (id) => state.crew[id].status === 'missing',
    );
    if (missing.length > 0 && nextRandom(state) < 0.45) {
      state.missingReturnUsed = true;
      const pick = missing[Math.floor(nextRandom(state) * missing.length)];
      return {
        kind: 'missing_return',
        id: 'missing_return',
        missingCrewId: pick,
        missingInfected: nextRandom(state) < 0.45,
      };
    }
  }
  return null;
}

export function resolveActiveEvent(state: GameState, choice: 'A' | 'B'): void {
  const ev = state.activeEvent;
  if (!ev) return;

  if (ev.kind === 'milestone') {
    if (ev.id === 'birthday') {
      if (choice === 'A') {
        removeItem(state, 'lighter', 1);
        getLivingHumanCrew(state).forEach((c) => {
          c.morale = clamp(c.morale + 26, 0, 100);
          c.grieving = false;
        });
      } else {
        getLivingHumanCrew(state).forEach((c) => (c.morale = clamp(c.morale + 14, 0, 100)));
      }
    } else if (ev.id === 'rainy_quiet') {
      if (choice === 'A') {
        addItem(state, 'water', 2);
        state.van.seal = clamp(state.van.seal - 6, 0, 100);
      } else {
        state.van.seal = clamp(state.van.seal + 5, 0, 100);
        getLivingHumanCrew(state).forEach((c) => (c.energy = clamp(c.energy + 1, 0, 4)));
      }
    } else if (ev.id === 'old_photo') {
      if (choice === 'A') {
        state.van.hasPhotoMemento = true;
        getLivingHumanCrew(state).forEach((c) => (c.morale = clamp(c.morale + 12, 0, 100)));
      }
    } else if (ev.id === 'radio_voice') {
      if (choice === 'A') {
        state.km += 12;
      }
    }
  } else if (ev.kind === 'missing_return' && ev.missingCrewId) {
    const m = state.crew[ev.missingCrewId];
    if (choice === 'A') {
      if (ev.missingInfected) {
        // Spore burst!
        m.status = 'dead';
        m.deathCause = 'spore';
        m.deathDay = state.day;
        state.van.seal = clamp(state.van.seal - 12, 0, 100);
        getLivingHumanCrew(state).forEach((c) => {
          c.spore = clamp(c.spore + 22, 0, 100);
          c.morale = clamp(c.morale - 18, 0, 100);
        });
      } else {
        m.status = 'in_van';
        m.health = 62;
        m.hunger = 45;
        m.thirst = 40;
        m.energy = 2;
        m.spore = 12;
        getLivingHumanCrew(state).forEach((c) => {
          c.morale = clamp(c.morale + 18, 0, 100);
          c.grieving = false;
        });
      }
    } else {
      m.status = 'dead';
      m.deathCause = 'abandoned';
      m.deathDay = state.day;
      getLivingHumanCrew(state).forEach((c) => {
        c.morale = clamp(c.morale - 16, 0, 100);
        c.grieving = true;
      });
    }
  }

  state.activeEvent = null;
}

export function killCrewMember(state: GameState, crewId: CrewId, cause: DeathCause): void {
  const c = state.crew[crewId];
  if (!c || c.status === 'dead') return;
  c.status = 'dead';
  c.health = 0;
  c.deathCause = cause;
  c.deathDay = state.day;
  addLog(state, crewId === 'pet' ? 'petDied' : 'memberDied', { name: crewId });
  if (crewId === 'father' || getLivingHumanCrew(state).length === 0) {
    triggerEndChronicle(state, cause);
  }
}

export function triggerEndChronicle(state: GameState, fallbackCause: DeathCause): void {
  getLivingHumanCrew(state).forEach((c) => {
    c.status = 'dead';
    c.health = 0;
    c.deathCause = c.deathCause ?? fallbackCause;
    c.deathDay = c.deathDay ?? state.day;
  });
  (Object.keys(CREW_DEFS) as CrewId[]).forEach((id) => {
    if (state.crew[id].status === 'missing') {
      state.crew[id].deathCause = state.crew[id].deathCause ?? 'evac_left';
    }
  });
  state.phase = 'chronicle';
}
