export type EntityCategory =
  | 'town-hall'
  | 'defense'
  | 'army'
  | 'resource'
  | 'trap'
  | 'hero'
  | 'pet'
  | 'troop'
  | 'spell'
  | 'siege'
  | 'guardian'
  | 'other';

export type TrackType = 'builder' | 'lab' | 'pet';

export type GoldPassTier = 0 | 10 | 15 | 20;

export interface CoCLevelData {
  level: number;
  timeSeconds: number;
  cost: number;
  resource: string;
  townHallRequired: number;
  laboratoryRequired?: number;
  heroHallLevelRequired?: number;
  petHouseLevelRequired?: number;
}

export interface CoCEntityData {
  dataId: number;
  id: string;
  name: string;
  nameAr: string;
  category: EntityCategory;
  track: TrackType;
  icon: string | null;
  maxLevel: number;
  totalPossibleTime: number;
  availByTH?: Record<string, { count: number; countAfterMerges?: number }>;
  maxLevelByTH: Record<string, number>;
  levels: CoCLevelData[];
}

export interface CoCDatabase {
  version: string;
  excludedDataIds: number[];
  excludedSuperchargeLevels: number;
  maxTownHall: number;
  labMaxByTH: Record<string, number>;
  petHouseMaxByTH: Record<string, number>;
  heroHallMaxByTH: Record<string, number>;
  townHall: {
    dataId: number;
    id: string;
    name: string;
    nameAr: string;
    category: 'town-hall';
    track: 'builder';
    levels: CoCLevelData[];
    weaponByTH: Record<
      string,
      {
        name: string;
        levels: { level: number; timeSeconds: number; cost: number; resource: string }[];
      }
    >;
    imagesByTH: Record<string, string>;
  };
  entities: Record<string, CoCEntityData>;
}

export interface VillageSettings {
  builders: number; // 1..7 (typically 5 or 6, optional 7 with Goblin Builder)
  goldPass: GoldPassTier; // 0, 10, 15, 20
}

export interface RawExportItem {
  data: number;
  lvl: number;
  cnt?: number;
  timer?: number;
  weapon?: number;
  gear_up?: number;
  extra?: boolean | number;
  supercharge?: number;
  types?: unknown;
}

export interface RawCoCExport {
  tag?: string;
  timestamp?: number;
  buildings?: RawExportItem[];
  traps?: RawExportItem[];
  units?: RawExportItem[];
  spells?: RawExportItem[];
  siege_machines?: RawExportItem[];
  heroes?: RawExportItem[];
  pets?: RawExportItem[];
  guardians?: RawExportItem[];
  helpers?: unknown[];
  [key: string]: unknown;
}

export interface VillageSlot {
  id: number; // 0..4
  name: string;
  settings: VillageSettings;
  rawJson: RawCoCExport | null;
  importedAtMs: number | null;
}

export interface ActiveTimer {
  key: string;
  dataId: number;
  name: string;
  nameAr: string;
  icon: string | null;
  category: EntityCategory;
  track: TrackType;
  fromLevel: number;
  toLevel: number;
  initialRemainingSeconds: number;
  endTimeMs: number;
  isSupercharge: boolean;
  note?: string;
}

export interface EntityProgressRow {
  dataId: number;
  id: string;
  name: string;
  nameAr: string;
  category: EntityCategory;
  track: TrackType;
  icon: string | null;
  maxLevelForTH: number;
  ownedCount: number;
  expectedCount: number;
  missingCount: number;
  levels: number[]; // Current level of each instance (including 0 for missing)
  minLevel: number;
  maxCurrentLevel: number;
  remainingSecondsBase: number; // unstarted remaining seconds before Gold Pass
  remainingSecondsDiscounted: number; // after Gold Pass (including live remaining timers)
  remainingActiveSeconds: number; // active running timer seconds included
  totalPossibleAtTH: number; // base full upgrade time from lvl 0/1 to max for TH (for progress %)
  completedSecondsAtTH: number;
  isMaxed: boolean;
  upgradingCount: number;
}

export interface CategorySummary {
  category: EntityCategory;
  labelAr: string;
  track: TrackType;
  remainingSecondsBase: number;
  remainingSecondsDiscounted: number;
  itemCount: number;
  remainingUpgradesCount: number;
  progressPercent: number;
}

export interface UnmappedExportEntry {
  dataId: number;
  group: 'buildings' | 'traps' | 'guardians' | 'heroes' | 'units' | 'spells' | 'siege_machines' | 'pets';
  level: number;
  count: number;
  timer: number;
}

export interface VillageCalculation {
  tag: string;
  townHallLevel: number;
  townHallImage: string | null;
  townHallWeaponLevel: number | null;
  townHallWeaponMax: number | null;
  exportTimestampMs: number;
  importedAtMs: number;
  settings: VillageSettings;
  // Counts excluded
  excludedWallsCount: number;
  excludedSuperchargeCount: number;
  // Raw track sums (discounted by Gold Pass on unstarted upgrades)
  builderTotalSecondsRaw: number; // all builder work summed (before dividing by builders)
  builderBaseSecondsRaw: number; // before Gold Pass discount (for savings display)
  builderSavingsSeconds: number;
  labTotalSeconds: number; // single Laboratory queue
  labBaseSeconds: number;
  labSavingsSeconds: number;
  petHouseTotalSeconds: number; // single Pet House queue
  petHouseBaseSeconds: number;
  petHouseSavingsSeconds: number;
  // Primary displayed max times:
  // WITHOUT LAB = parallelized Builder work across N builders
  maxTimeWithoutLabSeconds: number;
  // WITH LAB = true parallel finish time = max(builderParallel, lab, petHouse)
  maxTimeWithLabSeconds: number;
  // Also store sequential sum for complete transparency if user compares
  labExtraBeyondBuildersSeconds: number;
  petExtraBeyondBuildersSeconds: number;
  // Estimated completion timestamps
  finishWithoutLabMs: number;
  finishWithLabMs: number;
  // Overall progress % (weighted by base upgrade seconds, excluding walls & supercharge)
  overallProgressPercent: number;
  builderProgressPercent: number;
  labProgressPercent: number;
  petProgressPercent: number;
  // Active live timers
  activeTimers: ActiveTimer[];
  activeBuilderTimersCount: number;
  activeLabTimersCount: number;
  activePetTimersCount: number;
  // Detailed lists
  entities: EntityProgressRow[];
  categories: CategorySummary[];
  totalUpgradesRemaining: number;
  warnings: string[];
  unmappedItems: UnmappedExportEntry[];
}
