import dbRaw from '../data/cocDatabase.json';
import type {
  ActiveTimer,
  CategorySummary,
  CoCDatabase,
  CoCEntityData,
  EntityCategory,
  EntityProgressRow,
  RawCoCExport,
  RawExportItem,
  UnmappedExportEntry,
  VillageCalculation,
  VillageSettings,
} from '../types/village';

export const COC_DB = dbRaw as unknown as CoCDatabase;

export const WALL_DATA_ID = 1000010;
export const TOWN_HALL_DATA_ID = 1000001;

// Merged defense consumption mapping (TH16–TH19)
const RICOCHET_CANNON_ID = 1000085;
const MULTI_ARCHER_TOWER_ID = 1000084;
const MULTI_GEAR_TOWER_ID = 1000079;
const SUPER_WIZARD_TOWER_ID = 1000102;
const FIRECRACKER_TOWER_ID = 1900001; // synthetic ID until official TH19 export dataId is published
const CANNON_ID = 1000008;
const ARCHER_TOWER_ID = 1000009;
const WIZARD_TOWER_ID = 1000011;
const SCATTERSHOT_ID = 1000067;

export const CATEGORY_LABELS_AR: Record<EntityCategory, string> = {
  'town-hall': 'قاعة المدينة',
  defense: 'الدفاعات',
  army: 'مباني الجيش',
  resource: 'الموارد والتخزين',
  trap: 'الفخاخ',
  hero: 'الأبطال',
  guardian: 'الحرّاس',
  other: 'مباني أخرى',
  troop: 'القوات',
  spell: 'التعاويذ',
  siege: 'آلات الحصار',
  pet: 'الحيوانات الأليفة',
};

const CATEGORY_ORDER: EntityCategory[] = [
  'town-hall',
  'defense',
  'hero',
  'army',
  'resource',
  'trap',
  'guardian',
  'troop',
  'spell',
  'siege',
  'pet',
  'other',
];

export interface ParseResult {
  ok: true;
  data: RawCoCExport;
}
export interface ParseError {
  ok: false;
  error: string;
}

/**
 * Validates and parses a raw Clash of Clans village export JSON string.
 */
export function parseCoCExportJson(input: string): ParseResult | ParseError {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: 'الرجاء لصق بيانات JSON الخاصة بقريتك أولاً.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'تنسيق JSON غير صالح. تأكد من نسخ النص الكامل من إعدادات اللعبة (تصدير البيانات).',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'الملف لا يحتوي على بيانات قرية صالحة.' };
  }

  const obj = parsed as RawCoCExport;
  const hasBuildings = Array.isArray(obj.buildings);
  const hasUnits = Array.isArray(obj.units);
  const hasHeroes = Array.isArray(obj.heroes);
  const hasTraps = Array.isArray(obj.traps);

  if (!hasBuildings && !hasUnits && !hasHeroes && !hasTraps) {
    return {
      ok: false,
      error: 'هذا الملف لا يطابق تصدير Clash of Clans (يجب أن يحتوي على buildings أو heroes أو units).',
    };
  }

  if (hasBuildings) {
    const th = obj.buildings!.find((b) => b && Number(b.data) === TOWN_HALL_DATA_ID);
    if (!th || typeof th.lvl !== 'number' || th.lvl < 1) {
      return {
        ok: false,
        error: 'لم يتم العثور على قاعة المدينة (Town Hall - 1000001) داخل البيانات المستوردة.',
      };
    }
  }

  return { ok: true, data: obj };
}

function getLevelSum(
  entity: CoCEntityData,
  fromExclusive: number,
  toInclusive: number
): number {
  if (toInclusive <= fromExclusive) return 0;
  let total = 0;
  for (const lv of entity.levels) {
    if (lv.level > fromExclusive && lv.level <= toInclusive) {
      total += lv.timeSeconds;
    }
  }
  return total;
}

function getAvailableCount(entity: CoCEntityData, th: number): number {
  if (!entity.availByTH) return 1; // troops, spells, siege, pets, heroes
  const entry = entity.availByTH[String(th)];
  if (!entry) return 0;
  return entry.count || 0;
}

function getMergedConsumedMap(items: RawExportItem[]): Record<number, number> {
  const countOf = (id: number) =>
    items
      .filter((i) => Number(i.data) === id)
      .reduce((s, i) => s + (typeof i.cnt === 'number' && i.cnt > 0 ? i.cnt : 1), 0);

  const ricochet = countOf(RICOCHET_CANNON_ID);
  const multiArcher = countOf(MULTI_ARCHER_TOWER_ID);
  const multiGear = countOf(MULTI_GEAR_TOWER_ID);
  const superWizard = countOf(SUPER_WIZARD_TOWER_ID);
  const firecracker = countOf(FIRECRACKER_TOWER_ID);

  return {
    [CANNON_ID]: ricochet * 2 + multiGear * 1,
    [ARCHER_TOWER_ID]: multiArcher * 2 + multiGear * 1 + firecracker * 1,
    [WIZARD_TOWER_ID]: superWizard * 2,
    [SCATTERSHOT_ID]: firecracker * 1,
  };
}

/**
 * Full real calculation of a Clash of Clans village's remaining upgrade time.
 * - Excludes Walls (1000010) strictly
 * - Excludes Supercharge levels strictly
 * - Computes live timers anchored to export timestamp (or import timestamp)
 * - Applies Gold Pass discount strictly to unstarted upgrades
 * - Returns both WITHOUT LAB (builder parallel) and WITH LAB (true parallel finish)
 */
export function calculateVillage(
  raw: RawCoCExport,
  settings: VillageSettings,
  importedAtMs: number,
  nowMs: number = Date.now()
): VillageCalculation {
  const warnings: string[] = [];
  const boostFactor = Math.max(0, Math.min(0.2, (settings.goldPass || 0) / 100));
  const unstartedMultiplier = 1 - boostFactor;
  const buildersCount = Math.max(1, Math.min(7, Math.round(settings.builders || 6)));

  const buildings = Array.isArray(raw.buildings) ? raw.buildings : [];
  const traps = Array.isArray(raw.traps) ? raw.traps : [];
  const units = Array.isArray(raw.units) ? raw.units : [];
  const spells = Array.isArray(raw.spells) ? raw.spells : [];
  const siegeMachines = Array.isArray(raw.siege_machines) ? raw.siege_machines : [];
  const heroes = Array.isArray(raw.heroes) ? raw.heroes : [];
  const pets = Array.isArray(raw.pets) ? raw.pets : [];
  const guardians = Array.isArray(raw.guardians) ? raw.guardians : [];

  // Export timestamp in ms (official exports use Unix seconds)
  const rawTs = typeof raw.timestamp === 'number' && raw.timestamp > 1_000_000_000
    ? raw.timestamp < 10_000_000_000
      ? raw.timestamp * 1000
      : raw.timestamp
    : importedAtMs;
  const exportTimestampMs = rawTs;

  // Detect Town Hall
  const thEntry = buildings.find((b) => b && Number(b.data) === TOWN_HALL_DATA_ID);
  const rawThLevel = thEntry ? Math.max(1, Math.floor(thEntry.lvl || 1)) : 1;
  const townHallLevel = Math.min(COC_DB.maxTownHall, rawThLevel);
  const thImage =
    COC_DB.townHall.imagesByTH[String(townHallLevel)] ||
    COC_DB.townHall.imagesByTH[String(COC_DB.maxTownHall)] ||
    null;

  // Gather excluded counts (strictly excluded from math)
  let excludedWallsCount = 0;
  let excludedSuperchargeCount = 0;
  for (const b of buildings) {
    if (!b) continue;
    if (Number(b.data) === WALL_DATA_ID) {
      excludedWallsCount += typeof b.cnt === 'number' && b.cnt > 0 ? b.cnt : 1;
    }
    if (typeof b.supercharge === 'number' && b.supercharge > 0) {
      excludedSuperchargeCount += typeof b.cnt === 'number' && b.cnt > 0 ? b.cnt : 1;
    }
  }

  // Group all home village raw entries by dataId (excluding walls)
  const allGroups: {
    group: UnmappedExportEntry['group'];
    list: RawExportItem[];
    fallbackTrack: 'builder' | 'lab' | 'pet';
    fallbackCategory: EntityCategory;
  }[] = [
    { group: 'buildings', list: buildings, fallbackTrack: 'builder', fallbackCategory: 'defense' },
    { group: 'traps', list: traps, fallbackTrack: 'builder', fallbackCategory: 'trap' },
    { group: 'guardians', list: guardians, fallbackTrack: 'builder', fallbackCategory: 'guardian' },
    { group: 'heroes', list: heroes, fallbackTrack: 'builder', fallbackCategory: 'hero' },
    { group: 'units', list: units, fallbackTrack: 'lab', fallbackCategory: 'troop' },
    { group: 'spells', list: spells, fallbackTrack: 'lab', fallbackCategory: 'spell' },
    { group: 'siege_machines', list: siegeMachines, fallbackTrack: 'lab', fallbackCategory: 'siege' },
    { group: 'pets', list: pets, fallbackTrack: 'pet', fallbackCategory: 'pet' },
  ];

  const itemsByDataId = new Map<number, RawExportItem[]>();
  const itemMetaByDataId = new Map<
    number,
    {
      group: UnmappedExportEntry['group'];
      track: 'builder' | 'lab' | 'pet';
      category: EntityCategory;
    }
  >();
  for (const g of allGroups) {
    for (const item of g.list) {
      if (!item || typeof item.data !== 'number') continue;
      const id = Number(item.data);
      if (id === WALL_DATA_ID) continue; // Strictly exclude walls
      if (!itemsByDataId.has(id)) {
        itemsByDataId.set(id, []);
        itemMetaByDataId.set(id, {
          group: g.group,
          track: g.fallbackTrack,
          category: g.fallbackCategory,
        });
      }
      itemsByDataId.get(id)!.push(item);
    }
  }

  const mergedConsumed = getMergedConsumedMap([...buildings, ...guardians]);
  const activeTimers: ActiveTimer[] = [];
  const entityRows: EntityProgressRow[] = [];
  const unmappedItems: UnmappedExportEntry[] = [];
  const knownDbDataIds = new Set<number>([
    WALL_DATA_ID,
    TOWN_HALL_DATA_ID,
    ...Object.values(COC_DB.entities).map((e) => e.dataId),
  ]);

  // Process Town Hall weapon upgrade (e.g., TH17 Inferno Artillery)
  const thWeaponDef = COC_DB.townHall.weaponByTH[String(townHallLevel)];
  let townHallWeaponLevel: number | null = null;
  let townHallWeaponMax: number | null = null;
  let thRemainingBase = 0;
  let thRemainingDiscounted = 0;
  let thRemainingActive = 0;
  let thTotalPossible = 0;
  let thCompleted = 0;
  let thUpgrading = 0;

  if (thWeaponDef && thWeaponDef.levels.length > 1) {
    townHallWeaponMax = Math.max(...thWeaponDef.levels.map((l) => l.level));
    townHallWeaponLevel =
      thEntry && typeof thEntry.weapon === 'number' && thEntry.weapon >= 1
        ? Math.min(townHallWeaponMax, Math.floor(thEntry.weapon))
        : townHallWeaponMax; // If weapon field omitted, don't fabricate fake pending upgrades

    for (const wl of thWeaponDef.levels) {
      thTotalPossible += wl.timeSeconds;
      if (wl.level <= townHallWeaponLevel) {
        thCompleted += wl.timeSeconds;
      }
    }

    const thTimer = thEntry && typeof thEntry.timer === 'number' && thEntry.timer > 0 ? thEntry.timer : 0;
    if (thTimer > 0 && townHallWeaponLevel < townHallWeaponMax) {
      const endMs = exportTimestampMs + thTimer * 1000;
      const liveLeft = Math.max(0, Math.round((endMs - nowMs) / 1000));
      thRemainingActive += liveLeft;
      thRemainingBase += liveLeft;
      thRemainingDiscounted += liveLeft;
      thUpgrading = 1;
      activeTimers.push({
        key: `th-${townHallLevel}-weapon`,
        dataId: TOWN_HALL_DATA_ID,
        name: `${COC_DB.townHall.name} (${thWeaponDef.name})`,
        nameAr: `سلاح قاعة المدينة (${townHallLevel})`,
        icon: thImage,
        category: 'town-hall',
        track: 'builder',
        fromLevel: townHallWeaponLevel,
        toLevel: townHallWeaponLevel + 1,
        initialRemainingSeconds: thTimer,
        endTimeMs: endMs,
        isSupercharge: false,
      });
      for (const wl of thWeaponDef.levels) {
        if (wl.level > townHallWeaponLevel + 1) {
          thRemainingBase += wl.timeSeconds;
          thRemainingDiscounted += Math.round(wl.timeSeconds * unstartedMultiplier);
        }
      }
    } else if (townHallWeaponLevel < townHallWeaponMax) {
      for (const wl of thWeaponDef.levels) {
        if (wl.level > townHallWeaponLevel) {
          thRemainingBase += wl.timeSeconds;
          thRemainingDiscounted += Math.round(wl.timeSeconds * unstartedMultiplier);
        }
      }
    }
  } else if (thEntry && typeof thEntry.timer === 'number' && thEntry.timer > 0) {
    // Town Hall itself is upgrading to next TH
    const endMs = exportTimestampMs + thEntry.timer * 1000;
    const liveLeft = Math.max(0, Math.round((endMs - nowMs) / 1000));
    thRemainingActive += liveLeft;
    thRemainingBase += liveLeft;
    thRemainingDiscounted += liveLeft;
    thUpgrading = 1;
    activeTimers.push({
      key: `th-upgrade-${townHallLevel}`,
      dataId: TOWN_HALL_DATA_ID,
      name: COC_DB.townHall.name,
      nameAr: COC_DB.townHall.nameAr,
      icon: thImage,
      category: 'town-hall',
      track: 'builder',
      fromLevel: townHallLevel,
      toLevel: Math.min(COC_DB.maxTownHall, townHallLevel + 1),
      initialRemainingSeconds: thEntry.timer,
      endTimeMs: endMs,
      isSupercharge: false,
    });
  }

  entityRows.push({
    dataId: TOWN_HALL_DATA_ID,
    id: 'town-hall',
    name: COC_DB.townHall.name,
    nameAr: COC_DB.townHall.nameAr,
    category: 'town-hall',
    track: 'builder',
    icon: thImage,
    maxLevelForTH: townHallWeaponMax ?? townHallLevel,
    ownedCount: 1,
    expectedCount: 1,
    missingCount: 0,
    levels: [townHallWeaponLevel ?? townHallLevel],
    minLevel: townHallWeaponLevel ?? townHallLevel,
    maxCurrentLevel: townHallWeaponLevel ?? townHallLevel,
    remainingSecondsBase: thRemainingBase,
    remainingSecondsDiscounted: thRemainingDiscounted,
    remainingActiveSeconds: thRemainingActive,
    totalPossibleAtTH: thTotalPossible || 1,
    completedSecondsAtTH: thTotalPossible ? thCompleted : 1,
    isMaxed: thRemainingBase === 0 && thUpgrading === 0,
    upgradingCount: thUpgrading,
  });

  // Track accumulators
  let builderBaseRaw = thRemainingBase;
  let builderDiscountedRaw = thRemainingDiscounted;
  let labBaseTotal = 0;
  let labDiscountedTotal = 0;
  let petBaseTotal = 0;
  let petDiscountedTotal = 0;

  let builderPossibleTotal = thTotalPossible;
  let builderCompletedTotal = thCompleted;
  let labPossibleTotal = 0;
  let labCompletedTotal = 0;
  let petPossibleTotal = 0;
  let petCompletedTotal = 0;
  let totalUpgradesRemaining = thWeaponDef && townHallWeaponLevel !== null && townHallWeaponMax !== null
    ? Math.max(0, townHallWeaponMax - townHallWeaponLevel)
    : 0;

  // Iterate over all real entities in database
  for (const entity of Object.values(COC_DB.entities)) {
    const maxLevelForTH = entity.maxLevelByTH[String(townHallLevel)] || 0;
    const rawItems = itemsByDataId.get(entity.dataId) || [];

    // Skip entities unavailable at this Town Hall (unless the player somehow owns them)
    if (maxLevelForTH === 0 && rawItems.length === 0) continue;

    // Expand instances respecting `cnt`
    const instances: { lvl: number; timer: number; hasSuperchargeFlag: boolean }[] = [];
    for (const item of rawItems) {
      const cnt = typeof item.cnt === 'number' && item.cnt > 0 ? Math.floor(item.cnt) : 1;
      const lvl = Math.max(0, Math.floor(item.lvl || 0));
      const timer = typeof item.timer === 'number' && item.timer > 0 ? Math.floor(item.timer) : 0;
      const hasSuperchargeFlag =
        (typeof item.supercharge === 'number' && item.supercharge > 0) ||
        (lvl >= entity.maxLevel && timer > 0 && entity.track === 'builder');
      for (let i = 0; i < cnt; i++) {
        instances.push({
          lvl,
          // Only attach timer to first instance if cnt > 1 (in CoC exports active timer items have cnt=1)
          timer: i === 0 ? timer : 0,
          hasSuperchargeFlag,
        });
      }
    }

    // Determine expected owned count for buildings/traps/guardians
    const isCountableBuilding = Boolean(entity.availByTH);
    let expectedCount = 1;
    if (isCountableBuilding) {
      const rawMaxCount = getAvailableCount(entity, townHallLevel);
      const consumed = mergedConsumed[entity.dataId] || 0;
      expectedCount = Math.max(instances.length, Math.max(0, rawMaxCount - consumed));
      // If eagle artillery is 0 at TH17+ and not owned, skip
      if (expectedCount === 0 && instances.length === 0) continue;
    } else {
      // Heroes, troops, spells, siege, pets: max 1 instance
      expectedCount = 1;
      // Only include if unlocked at this TH (maxLevelForTH > 0) or owned
      if (maxLevelForTH === 0 && instances.length === 0) continue;
    }

    const missingCount = Math.max(0, expectedCount - instances.length);
    const effectiveMaxLvl = Math.max(maxLevelForTH, ...instances.map((i) => i.lvl));
    const singlePossibleAtTH = getLevelSum(entity, 0, maxLevelForTH);
    const totalPossibleAtTH = singlePossibleAtTH * expectedCount;

    let remainingBase = 0;
    let remainingDiscounted = 0;
    let remainingActive = 0;
    let completedAtTH = 0;
    let upgradingCount = 0;
    const levels: number[] = [];

    // Process owned instances
    for (let idx = 0; idx < instances.length; idx++) {
      const inst = instances[idx];
      levels.push(inst.lvl);

      const clampedLvl = Math.min(inst.lvl, maxLevelForTH);
      completedAtTH += getLevelSum(entity, 0, clampedLvl);

      if (inst.timer > 0) {
        const endTimeMs = exportTimestampMs + inst.timer * 1000;
        const liveLeft = Math.max(0, Math.round((endTimeMs - nowMs) / 1000));
        const isBuildingTrack = entity.track === 'builder' && entity.category !== 'hero';
        const isSuper =
          isBuildingTrack &&
          (inst.hasSuperchargeFlag || (inst.lvl >= maxLevelForTH && maxLevelForTH > 0));

        // Show live timer in active builders/lab/pet list ALWAYS so user tracks their real workers
        activeTimers.push({
          key: `${entity.dataId}-${idx}-${inst.lvl}`,
          dataId: entity.dataId,
          name: entity.name,
          nameAr: entity.nameAr,
          icon: entity.icon,
          category: entity.category,
          track: entity.track,
          fromLevel: inst.lvl,
          toLevel: isSuper ? inst.lvl : inst.lvl + 1,
          initialRemainingSeconds: inst.timer,
          endTimeMs,
          isSupercharge: isSuper,
          note: isSuper ? 'ترقية سوبر تشارج (مستثناة من وقت الماكس)' : undefined,
        });

        upgradingCount++;

        if (isSuper) {
          // Supercharge timer is EXCLUDED from max-time calculations!
          continue;
        }

        // Standard upgrade in progress: count live remaining seconds to finish current upgrade (lvl -> lvl+1)
        // plus unstarted remaining upgrades (lvl+2 .. maxLevelForTH) discounted by Gold Pass
        if (inst.lvl < maxLevelForTH) {
          remainingActive += liveLeft;
          remainingBase += liveLeft;
          remainingDiscounted += liveLeft;
          const afterCurrentBase = getLevelSum(entity, inst.lvl + 1, maxLevelForTH);
          remainingBase += afterCurrentBase;
          remainingDiscounted += Math.round(afterCurrentBase * unstartedMultiplier);
          totalUpgradesRemaining += maxLevelForTH - inst.lvl;
        }
      } else if (inst.lvl < maxLevelForTH) {
        const unstarted = getLevelSum(entity, inst.lvl, maxLevelForTH);
        remainingBase += unstarted;
        remainingDiscounted += Math.round(unstarted * unstartedMultiplier);
        totalUpgradesRemaining += maxLevelForTH - inst.lvl;
      }
    }

    // Process missing (unbuilt / unowned) instances unlocked at this TH
    for (let m = 0; m < missingCount; m++) {
      levels.push(0);
      if (maxLevelForTH > 0) {
        const unstarted = getLevelSum(entity, 0, maxLevelForTH);
        remainingBase += unstarted;
        remainingDiscounted += Math.round(unstarted * unstartedMultiplier);
        // Count real levels with > 0s upgrade time
        totalUpgradesRemaining += entity.levels.filter(
          (l) => l.level <= maxLevelForTH && l.timeSeconds > 0
        ).length;
      }
    }

    // Track sums
    if (entity.track === 'builder') {
      builderBaseRaw += remainingBase;
      builderDiscountedRaw += remainingDiscounted;
      builderPossibleTotal += totalPossibleAtTH;
      builderCompletedTotal += completedAtTH;
    } else if (entity.track === 'lab') {
      labBaseTotal += remainingBase;
      labDiscountedTotal += remainingDiscounted;
      labPossibleTotal += totalPossibleAtTH;
      labCompletedTotal += completedAtTH;
    } else if (entity.track === 'pet') {
      petBaseTotal += remainingBase;
      petDiscountedTotal += remainingDiscounted;
      petPossibleTotal += totalPossibleAtTH;
      petCompletedTotal += completedAtTH;
    }

    entityRows.push({
      dataId: entity.dataId,
      id: entity.id,
      name: entity.name,
      nameAr: entity.nameAr,
      category: entity.category,
      track: entity.track,
      icon: entity.icon,
      maxLevelForTH,
      ownedCount: instances.length,
      expectedCount,
      missingCount,
      levels,
      minLevel: levels.length ? Math.min(...levels) : 0,
      maxCurrentLevel: levels.length ? Math.max(...levels) : 0,
      remainingSecondsBase: remainingBase,
      remainingSecondsDiscounted: remainingDiscounted,
      remainingActiveSeconds: remainingActive,
      totalPossibleAtTH,
      completedSecondsAtTH: completedAtTH,
      isMaxed: remainingBase === 0,
      upgradingCount,
    });
  }

  // Capture ANY unmapped items from real JSON exports (e.g., new TH19 buildings whose official IDs aren't published yet)
  // so ZERO active builder/lab/pet timers are ever dropped!
  const unmappedLabelByGroup: Record<UnmappedExportEntry['group'], string> = {
    buildings: 'مبنى',
    traps: 'فخ',
    guardians: 'حارس',
    heroes: 'بطل',
    units: 'قوة',
    spells: 'تعويذة',
    siege_machines: 'حصار',
    pets: 'حيوان',
  };
  let unmappedActiveTimersCount = 0;
  for (const [dataId, rawItems] of itemsByDataId.entries()) {
    if (knownDbDataIds.has(dataId)) continue;
    const meta = itemMetaByDataId.get(dataId);
    if (!meta) continue;

    let groupActiveLeft = 0;
    let groupUpgrading = 0;
    const groupLevels: number[] = [];

    for (let idx = 0; idx < rawItems.length; idx++) {
      const item = rawItems[idx];
      const cnt = typeof item.cnt === 'number' && item.cnt > 0 ? Math.floor(item.cnt) : 1;
      const lvl = Math.max(0, Math.floor(item.lvl || 0));
      const timer = typeof item.timer === 'number' && item.timer > 0 ? Math.floor(item.timer) : 0;

      unmappedItems.push({
        dataId,
        group: meta.group,
        level: lvl,
        count: cnt,
        timer,
      });

      for (let i = 0; i < cnt; i++) {
        groupLevels.push(lvl);
      }

      if (timer > 0) {
        const endTimeMs = exportTimestampMs + timer * 1000;
        const liveLeft = Math.max(0, Math.round((endTimeMs - nowMs) / 1000));
        const labelAr = `${unmappedLabelByGroup[meta.group]} #${dataId}`;
        activeTimers.push({
          key: `unmapped-${dataId}-${idx}-${lvl}`,
          dataId,
          name: `New TH19 Item #${dataId}`,
          nameAr: labelAr,
          icon: null,
          category: meta.category,
          track: meta.track,
          fromLevel: lvl,
          toLevel: lvl + 1,
          initialRemainingSeconds: timer,
          endTimeMs,
          isSupercharge: false,
          note: 'تم رصد عدّاد البناء مباشرة من ملف JSON',
        });

        unmappedActiveTimersCount++;
        groupUpgrading++;
        groupActiveLeft += liveLeft;
        totalUpgradesRemaining += 1;

        if (meta.track === 'builder') {
          builderBaseRaw += liveLeft;
          builderDiscountedRaw += liveLeft;
          builderPossibleTotal += liveLeft;
        } else if (meta.track === 'lab') {
          labBaseTotal += liveLeft;
          labDiscountedTotal += liveLeft;
          labPossibleTotal += liveLeft;
        } else if (meta.track === 'pet') {
          petBaseTotal += liveLeft;
          petDiscountedTotal += liveLeft;
          petPossibleTotal += liveLeft;
        }
      }
    }

    if (groupUpgrading > 0) {
      entityRows.push({
        dataId,
        id: `unmapped-${dataId}`,
        name: `New TH19 Item #${dataId}`,
        nameAr: `${unmappedLabelByGroup[meta.group]} #${dataId}`,
        category: meta.category,
        track: meta.track,
        icon: null,
        maxLevelForTH: Math.max(...groupLevels, 0) + 1,
        ownedCount: groupLevels.length,
        expectedCount: groupLevels.length,
        missingCount: 0,
        levels: groupLevels,
        minLevel: Math.min(...groupLevels),
        maxCurrentLevel: Math.max(...groupLevels),
        remainingSecondsBase: groupActiveLeft,
        remainingSecondsDiscounted: groupActiveLeft,
        remainingActiveSeconds: groupActiveLeft,
        totalPossibleAtTH: Math.max(1, groupActiveLeft),
        completedSecondsAtTH: 0,
        isMaxed: false,
        upgradingCount: groupUpgrading,
      });
    }
  }

  if (unmappedActiveTimersCount > 0) {
    warnings.push(
      `تم احتساب ${unmappedActiveTimersCount} ترقية جارية لمبانٍ جديدة من تحديث تاون 19 مباشرةً من ملف JSON.`
    );
  }

  // Sort active timers soonest to finish first
  activeTimers.sort((a, b) => a.endTimeMs - b.endTimeMs);

  // Build category summaries
  const categories: CategorySummary[] = [];
  for (const cat of CATEGORY_ORDER) {
    const rows = entityRows.filter((r) => r.category === cat);
    if (rows.length === 0) continue;
    const remBase = rows.reduce((s, r) => s + r.remainingSecondsBase, 0);
    const remDisc = rows.reduce((s, r) => s + r.remainingSecondsDiscounted, 0);
    const poss = rows.reduce((s, r) => s + r.totalPossibleAtTH, 0);
    const comp = rows.reduce((s, r) => s + r.completedSecondsAtTH, 0);
    const remUpgrades = rows.reduce(
      (s, r) =>
        s +
        r.levels.reduce((ls, l) => ls + Math.max(0, r.maxLevelForTH - l), 0),
      0
    );
    categories.push({
      category: cat,
      labelAr: CATEGORY_LABELS_AR[cat],
      track: rows[0].track,
      remainingSecondsBase: remBase,
      remainingSecondsDiscounted: remDisc,
      itemCount: rows.reduce((s, r) => s + r.expectedCount, 0),
      remainingUpgradesCount: remUpgrades,
      progressPercent: poss > 0 ? Math.min(100, (comp / poss) * 100) : 100,
    });
  }

  // Core Max Time math:
  // WITHOUT LAB = Builder parallel duration across N builders
  const maxTimeWithoutLabSeconds = Math.ceil(builderDiscountedRaw / buildersCount);
  const builderBaseParallel = Math.ceil(builderBaseRaw / buildersCount);

  // WITH LAB = Real parallel village finish time = max(Builders Parallel, Laboratory, Pet House)
  const maxTimeWithLabSeconds = Math.max(
    maxTimeWithoutLabSeconds,
    labDiscountedTotal,
    petDiscountedTotal
  );

  const labExtraBeyondBuildersSeconds = Math.max(
    0,
    labDiscountedTotal - maxTimeWithoutLabSeconds
  );
  const petExtraBeyondBuildersSeconds = Math.max(
    0,
    petDiscountedTotal - maxTimeWithoutLabSeconds
  );

  const totalPossibleAll = builderPossibleTotal + labPossibleTotal + petPossibleTotal;
  const totalCompletedAll = builderCompletedTotal + labCompletedTotal + petCompletedTotal;

  if (excludedWallsCount > 0) {
    warnings.push(`تم استثناء ${excludedWallsCount} جدار من الحسابات.`);
  }
  if (excludedSuperchargeCount > 0) {
    warnings.push(`تم استثناء ${excludedSuperchargeCount} مبنى سوبر تشارج من وقت الماكس.`);
  }

  // Sort entities inside display: remaining time desc, then name
  entityRows.sort((a, b) => {
    if (b.remainingSecondsDiscounted !== a.remainingSecondsDiscounted) {
      return b.remainingSecondsDiscounted - a.remainingSecondsDiscounted;
    }
    return a.nameAr.localeCompare(b.nameAr, 'ar');
  });

  return {
    tag: typeof raw.tag === 'string' && raw.tag.trim() ? raw.tag.trim() : 'غير محدد',
    townHallLevel,
    townHallImage: thImage,
    townHallWeaponLevel,
    townHallWeaponMax,
    exportTimestampMs,
    importedAtMs,
    settings: { builders: buildersCount, goldPass: settings.goldPass },
    excludedWallsCount,
    excludedSuperchargeCount,
    builderTotalSecondsRaw: builderDiscountedRaw,
    builderBaseSecondsRaw: builderBaseRaw,
    builderSavingsSeconds: Math.max(0, builderBaseParallel - maxTimeWithoutLabSeconds),
    labTotalSeconds: labDiscountedTotal,
    labBaseSeconds: labBaseTotal,
    labSavingsSeconds: Math.max(0, labBaseTotal - labDiscountedTotal),
    petHouseTotalSeconds: petDiscountedTotal,
    petHouseBaseSeconds: petBaseTotal,
    petHouseSavingsSeconds: Math.max(0, petBaseTotal - petDiscountedTotal),
    maxTimeWithoutLabSeconds,
    maxTimeWithLabSeconds,
    labExtraBeyondBuildersSeconds,
    petExtraBeyondBuildersSeconds,
    finishWithoutLabMs: nowMs + maxTimeWithoutLabSeconds * 1000,
    finishWithLabMs: nowMs + maxTimeWithLabSeconds * 1000,
    overallProgressPercent:
      totalPossibleAll > 0 ? Math.min(100, (totalCompletedAll / totalPossibleAll) * 100) : 100,
    builderProgressPercent:
      builderPossibleTotal > 0 ? Math.min(100, (builderCompletedTotal / builderPossibleTotal) * 100) : 100,
    labProgressPercent:
      labPossibleTotal > 0 ? Math.min(100, (labCompletedTotal / labPossibleTotal) * 100) : 100,
    petProgressPercent:
      petPossibleTotal > 0 ? Math.min(100, (petCompletedTotal / petPossibleTotal) * 100) : 100,
    activeTimers,
    activeBuilderTimersCount: activeTimers.filter((t) => t.track === 'builder').length,
    activeLabTimersCount: activeTimers.filter((t) => t.track === 'lab').length,
    activePetTimersCount: activeTimers.filter((t) => t.track === 'pet').length,
    entities: entityRows,
    categories,
    totalUpgradesRemaining,
    warnings,
    unmappedItems,
  };
}

export interface CountdownToken {
  value: string;
  unit: 'ي' | 'س' | 'د' | 'ث';
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  tokens: CountdownToken[];
}

export function getCountdownParts(totalSeconds: number): CountdownParts {
  const s = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  const tokens: CountdownToken[] = [];
  if (days > 0) {
    tokens.push({ value: String(days), unit: 'ي' });
    tokens.push({ value: pad(hours), unit: 'س' });
    tokens.push({ value: pad(minutes), unit: 'د' });
    tokens.push({ value: pad(seconds), unit: 'ث' });
  } else if (hours > 0) {
    tokens.push({ value: String(hours), unit: 'س' });
    tokens.push({ value: pad(minutes), unit: 'د' });
    tokens.push({ value: pad(seconds), unit: 'ث' });
  } else if (minutes > 0) {
    tokens.push({ value: String(minutes), unit: 'د' });
    tokens.push({ value: pad(seconds), unit: 'ث' });
  } else {
    tokens.push({ value: String(seconds), unit: 'ث' });
  }

  return { days, hours, minutes, seconds, tokens };
}

/**
 * Formats seconds in exact Clash of Clans in-game style (e.g., "14ي 6س", "378ي 12س", "5س 30د")
 */
export function formatDurationAr(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  if (s === 0) return 'ماكس';

  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);

  if (days > 0) {
    return hours > 0 ? `${days}ي ${hours}س` : `${days}ي`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}س ${minutes}د` : `${hours}س`;
  }
  return `${Math.max(1, minutes)}د`;
}

/**
 * Formats seconds in exact Clash of Clans ticking style (e.g., "3ي 14س 22د 05ث")
 */
export function formatCountdown(totalSeconds: number): string {
  const { tokens } = getCountdownParts(totalSeconds);
  return tokens.map((t) => `${t.value}${t.unit}`).join(' ');
}

/**
 * Formats a target finish date in Arabic (e.g., "14 مارس 2027")
 */
export function formatTargetDateAr(timestampMs: number): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(timestampMs));
  } catch {
    return new Date(timestampMs).toLocaleDateString();
  }
}

export function formatShortTimeAr(timestampMs: number): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestampMs));
  } catch {
    return new Date(timestampMs).toLocaleString();
  }
}

export function getMonthsDaysAr(totalSeconds: number): string {
  const days = Math.floor(Math.max(0, totalSeconds) / 86400);
  if (days < 30) return formatDurationAr(totalSeconds);
  const months = Math.floor(days / 30);
  const remDays = days % 30;
  if (remDays === 0) return `${months} شهر`;
  return `${months} شهر و ${remDays} يوم`;
}
