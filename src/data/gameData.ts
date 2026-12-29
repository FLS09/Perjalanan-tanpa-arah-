export type CrewId = 'father' | 'mother' | 'teen' | 'child' | 'elder' | 'pet';

export type ItemId =
  | 'fuel'
  | 'water'
  | 'raw_water'
  | 'food'
  | 'mask'
  | 'antifungal'
  | 'firstaid'
  | 'tarp'
  | 'tools'
  | 'tire'
  | 'flashlight'
  | 'machete'
  | 'rope'
  | 'map'
  | 'coffee'
  | 'lighter';

export type LocationType = 'warung' | 'spbu' | 'puskesmas' | 'house' | 'posronda' | 'bridge';
export type Season = 'monsoon' | 'dry';

export type GamePhase =
  | 'title'
  | 'intro'
  | 'evac'
  | 'cabin'
  | 'drive'
  | 'trunk'
  | 'explore'
  | 'night'
  | 'chronicle';

export type GraphicsPreset = 'low' | 'cinematic' | 'high';

export interface GraphicsSettings {
  preset: GraphicsPreset;
  resolutionScale: number; // 0.5 - 1.25
  exposure: number; // 0.7 - 1.5
  fov: number; // 65 - 88
  volumetricFog: 'off' | 'low' | 'high';
  aoMode: 'off' | 'baked' | 'ssao';
  bokehFlare: boolean;
  filmGrain: boolean;
  sporeDensity: 'low' | 'high';
  volume: number; // 0 - 1
  muted: boolean;
  sensitivity: number; // 0.4 - 2.0
  touchMode: 'auto' | 'on' | 'off';
  showTelemetry: boolean;
}

export const GRAPHICS_PRESETS: Record<GraphicsPreset, Partial<GraphicsSettings>> = {
  low: {
    preset: 'low',
    resolutionScale: 0.55,
    exposure: 1.08,
    volumetricFog: 'low',
    aoMode: 'baked',
    bokehFlare: false,
    filmGrain: false,
    sporeDensity: 'low',
  },
  cinematic: {
    preset: 'cinematic',
    resolutionScale: 0.75,
    exposure: 1.12,
    volumetricFog: 'high',
    aoMode: 'ssao',
    bokehFlare: true,
    filmGrain: true,
    sporeDensity: 'high',
  },
  high: {
    preset: 'high',
    resolutionScale: 1.0,
    exposure: 1.15,
    volumetricFog: 'high',
    aoMode: 'ssao',
    bokehFlare: true,
    filmGrain: true,
    sporeDensity: 'high',
  },
};

export interface CrewDefinition {
  id: CrewId;
  isPet?: boolean;
  isDriver?: boolean;
  carryWeight: number; // speed multiplier when carried
  rationScale: number; // 0.5 for child
  baseHealth: number;
  shirtColor: number;
  accentColor: number;
  height: number;
}

export const CREW_DEFS: Record<CrewId, CrewDefinition> = {
  father: { id: 'father', isDriver: true, carryWeight: 1, rationScale: 1, baseHealth: 100, shirtColor: 0x4b5548, accentColor: 0x3b3329, height: 1.72 },
  mother: { id: 'mother', carryWeight: 0.78, rationScale: 1, baseHealth: 95, shirtColor: 0x6b4744, accentColor: 0x8f7e6a, height: 1.58 },
  teen: { id: 'teen', carryWeight: 0.84, rationScale: 1, baseHealth: 100, shirtColor: 0x3b4d5d, accentColor: 0x9b8a5b, height: 1.66 },
  child: { id: 'child', carryWeight: 0.94, rationScale: 0.5, baseHealth: 85, shirtColor: 0x8c703b, accentColor: 0x3b444d, height: 1.12 },
  elder: { id: 'elder', carryWeight: 0.62, rationScale: 0.85, baseHealth: 80, shirtColor: 0x5c5347, accentColor: 0x262926, height: 1.52 },
  pet: { id: 'pet', isPet: true, carryWeight: 0.98, rationScale: 0.35, baseHealth: 65, shirtColor: 0xc29357, accentColor: 0x3b2d22, height: 0.38 },
};

export interface ItemDefinition {
  id: ItemId;
  slots: number;
  large?: boolean;
  color: number;
  accent: number;
  category: 'resource' | 'medical' | 'tool' | 'comfort';
}

export const ITEM_DEFS: Record<ItemId, ItemDefinition> = {
  fuel: { id: 'fuel', slots: 2, large: true, color: 0xa33a2c, accent: 0xd9a13b, category: 'resource' },
  water: { id: 'water', slots: 1, color: 0x4b8ca8, accent: 0xcce8f2, category: 'resource' },
  raw_water: { id: 'raw_water', slots: 1, color: 0x6b7c68, accent: 0xa3b39f, category: 'resource' },
  food: { id: 'food', slots: 1, color: 0xc29446, accent: 0x6e3a2d, category: 'resource' },
  mask: { id: 'mask', slots: 1, color: 0xd1d4ce, accent: 0x648a78, category: 'medical' },
  antifungal: { id: 'antifungal', slots: 1, color: 0x9c6fa3, accent: 0xe8dfe8, category: 'medical' },
  firstaid: { id: 'firstaid', slots: 1, color: 0xcfd1cb, accent: 0xb53c32, category: 'medical' },
  tarp: { id: 'tarp', slots: 2, large: true, color: 0x3a6a8c, accent: 0x9a9c95, category: 'tool' },
  tools: { id: 'tools', slots: 2, large: true, color: 0x5c6368, accent: 0xc27734, category: 'tool' },
  tire: { id: 'tire', slots: 2, large: true, color: 0x262829, accent: 0x696d70, category: 'tool' },
  flashlight: { id: 'flashlight', slots: 1, color: 0x3c403e, accent: 0xf2c96b, category: 'tool' },
  machete: { id: 'machete', slots: 1, color: 0x8d9699, accent: 0x523926, category: 'tool' },
  rope: { id: 'rope', slots: 1, color: 0x9e8660, accent: 0x614e35, category: 'tool' },
  map: { id: 'map', slots: 1, color: 0xc9bc9b, accent: 0x6e4b34, category: 'tool' },
  coffee: { id: 'coffee', slots: 1, color: 0x593d2b, accent: 0xcfa259, category: 'comfort' },
  lighter: { id: 'lighter', slots: 1, color: 0xc2543a, accent: 0xd1d4ce, category: 'tool' },
};

export interface LocationDef {
  id: LocationType;
  baseFuelCost: number;
  baseEnergyCost: number;
  danger: 1 | 2 | 3;
  sporeDensity: number;
  lootPool: ItemId[];
  synergyType: 'plank_door' | 'cellar_hole' | 'pos_survivor' | 'river_draw';
  synergyRewards: ItemId[];
  fogColor: number;
  fogDensity: number;
  groundColor: number;
}

export const LOCATION_DEFS: Record<LocationType, LocationDef> = {
  warung: {
    id: 'warung',
    baseFuelCost: 10,
    baseEnergyCost: 1,
    danger: 2,
    sporeDensity: 0.45,
    lootPool: ['food', 'water', 'coffee', 'lighter', 'mask', 'tarp'],
    synergyType: 'plank_door',
    synergyRewards: ['food', 'water', 'antifungal', 'coffee'],
    fogColor: 0x262f28,
    fogDensity: 0.068,
    groundColor: 0x3b3830,
  },
  spbu: {
    id: 'spbu',
    baseFuelCost: 12,
    baseEnergyCost: 1,
    danger: 2,
    sporeDensity: 0.5,
    lootPool: ['fuel', 'tools', 'tire', 'flashlight', 'lighter', 'machete'],
    synergyType: 'cellar_hole',
    synergyRewards: ['fuel', 'tools', 'tire'],
    fogColor: 0x282b29,
    fogDensity: 0.064,
    groundColor: 0x303330,
  },
  puskesmas: {
    id: 'puskesmas',
    baseFuelCost: 14,
    baseEnergyCost: 2,
    danger: 3,
    sporeDensity: 0.85,
    lootPool: ['mask', 'antifungal', 'firstaid', 'water', 'flashlight'],
    synergyType: 'plank_door',
    synergyRewards: ['antifungal', 'antifungal', 'firstaid', 'mask'],
    fogColor: 0x2e2833,
    fogDensity: 0.078,
    groundColor: 0x3c403c,
  },
  house: {
    id: 'house',
    baseFuelCost: 9,
    baseEnergyCost: 1,
    danger: 1,
    sporeDensity: 0.35,
    lootPool: ['tarp', 'rope', 'machete', 'food', 'water', 'map', 'coffee'],
    synergyType: 'cellar_hole',
    synergyRewards: ['antifungal', 'map', 'food', 'water'],
    fogColor: 0x242c24,
    fogDensity: 0.06,
    groundColor: 0x38342b,
  },
  posronda: {
    id: 'posronda',
    baseFuelCost: 11,
    baseEnergyCost: 1,
    danger: 1,
    sporeDensity: 0.4,
    lootPool: ['map', 'coffee', 'flashlight', 'food', 'fuel', 'rope'],
    synergyType: 'pos_survivor',
    synergyRewards: ['antifungal', 'fuel', 'water', 'map'],
    fogColor: 0x242b29,
    fogDensity: 0.07,
    groundColor: 0x2d3328,
  },
  bridge: {
    id: 'bridge',
    baseFuelCost: 8,
    baseEnergyCost: 1,
    danger: 2,
    sporeDensity: 0.55,
    lootPool: ['raw_water', 'raw_water', 'rope', 'tarp', 'food'],
    synergyType: 'river_draw',
    synergyRewards: ['raw_water', 'raw_water'],
    fogColor: 0x222c2c,
    fogDensity: 0.062,
    groundColor: 0x2f3b35,
  },
};

export interface EvacSpawnDef {
  id: string;
  kind: 'item' | 'crew';
  itemId?: ItemId;
  crewId?: CrewId;
  pos: [number, number, number];
}

// Initial house layout spawns (outside van is at x: 0, z: 7.5; house interior spans z: -8 to 2)
export const EVAC_SPAWNS: EvacSpawnDef[] = [
  // Family members in distinct readable rooms
  { id: 'c_mother', kind: 'crew', crewId: 'mother', pos: [-2.4, 0, -4.6] }, // kitchen
  { id: 'c_teen', kind: 'crew', crewId: 'teen', pos: [2.8, 0, -4.8] }, // bedroom 1
  { id: 'c_child', kind: 'crew', crewId: 'child', pos: [-0.8, 0, -0.6] }, // living room
  { id: 'c_elder', kind: 'crew', crewId: 'elder', pos: [3.2, 0, -0.8] }, // side room
  { id: 'c_pet', kind: 'crew', crewId: 'pet', pos: [-2.8, 0, 1.4] }, // front porch

  // Key supplies inside house & porch (grounded on floor y=0 or exact table heights)
  { id: 'i_fuel1', kind: 'item', itemId: 'fuel', pos: [3.6, 0, -6.2] },
  { id: 'i_water1', kind: 'item', itemId: 'water', pos: [-3.6, 0, -3.5] },
  { id: 'i_food1', kind: 'item', itemId: 'food', pos: [-2.1, 0.78, -5.8] }, // kitchen counter
  { id: 'i_mask1', kind: 'item', itemId: 'mask', pos: [0.85, 0.52, -1.8] }, // TV stand
  { id: 'i_meds1', kind: 'item', itemId: 'antifungal', pos: [-3.6, 0.78, -5.8] }, // kitchen counter
  { id: 'i_aid1', kind: 'item', itemId: 'firstaid', pos: [3.4, 0.5, -5.2] }, // bed
  { id: 'i_tarp1', kind: 'item', itemId: 'tarp', pos: [-4.0, 0, 0.6] },
  { id: 'i_tools1', kind: 'item', itemId: 'tools', pos: [3.9, 0, 2.2] },
  { id: 'i_light1', kind: 'item', itemId: 'flashlight', pos: [-0.05, 0.52, -1.8] }, // TV stand
  { id: 'i_machete1', kind: 'item', itemId: 'machete', pos: [-3.9, 0, 2.4] },
  { id: 'i_rope1', kind: 'item', itemId: 'rope', pos: [2.4, 0, -6.5] },
  { id: 'i_map1', kind: 'item', itemId: 'map', pos: [-0.95, 0.55, 0.2] }, // sofa seat
  { id: 'i_coffee1', kind: 'item', itemId: 'coffee', pos: [-2.85, 0.78, -5.8] }, // kitchen counter
  { id: 'i_lighter1', kind: 'item', itemId: 'lighter', pos: [-4.15, 0.78, -5.8] }, // kitchen counter
  { id: 'i_tire1', kind: 'item', itemId: 'tire', pos: [4.2, 0, 4.1] },
];
