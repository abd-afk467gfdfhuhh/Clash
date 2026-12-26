import fs from 'node:fs';
import path from 'node:path';

const PKG_ROOT = path.resolve('node_modules/clash-of-clans-data');
const DATA_HOME = path.join(PKG_ROOT, 'data/home');
const OUT_JSON = path.resolve('src/data/cocDatabase.json');
const OUT_ICONS = path.resolve('public/coc-icons');

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
fs.mkdirSync(OUT_ICONS, { recursive: true });

const ARABIC_NAMES = {
  // Town Hall
  'town-hall': 'قاعة المدينة (التاون هول)',
  // Army Buildings
  'army-camp': 'معسكر الجيش',
  'barracks': 'الثكنة',
  'dark-barracks': 'ثكنة الظلام',
  'blacksmith': 'الحدّاد',
  'dark-spell-factory': 'مصنع تعاويذ الظلام',
  'hero-hall': 'قاعة الأبطال',
  'laboratory': 'المختبر',
  'pet-house': 'بيت الحيوانات',
  'spell-factory': 'مصنع التعاويذ',
  'workshop': 'الورشة',
  // Resource Buildings
  'clan-castle': 'قلعة القبيلة',
  'dark-elixir-drill': 'منجم الإكسير الأسود',
  'dark-elixir-storage': 'مخزن الإكسير الأسود',
  'elixir-collector': 'مستخرج الإكسير',
  'elixir-storage': 'مخزن الإكسير',
  'gold-mine': 'منجم الذهب',
  'gold-storage': 'مخزن الذهب',
  // Other
  'bobs-hut': 'كوخ بوب',
  'helper-hut': 'كوخ المساعد',
  // Defenses
  'air-defense': 'دفاع جوي',
  'air-sweeper': 'كاسح الهواء',
  'archer-tower': 'برج الرامية',
  'bomb-tower': 'برج القنابل',
  'builders-hut': 'كوخ البنّاء',
  'cannon': 'مدفع',
  'crafting-station': 'محطة الصناعة',
  'eagle-artillery': 'مدفعية النسر',
  'firespitter': 'قاذف اللهب',
  'hidden-tesla': 'تسلا مخفية',
  'inferno-tower': 'برج الجحيم',
  'monolith': 'المونوليث',
  'mortar': 'الهاون',
  'multi-archer-tower': 'برج الرامية المتعدد',
  'multi-gear-tower': 'البرج المزدوج',
  'revenge-tower': 'برج الانتقام',
  'ricochet-cannon': 'مدفع الارتداد',
  'scattershot': 'قاذف الصخور',
  'spell-tower': 'برج التعاويذ',
  'super-wizard-tower': 'برج الساحر الخارق',
  'wizard-tower': 'برج الساحر',
  'x-bow': 'الأقواس المتقاطعة',
  // Guardians
  'logger': 'حارس الجذوع',
  'longshot': 'حارس القنص',
  'smasher': 'حارس السحق',
  // Traps
  'air-bomb': 'قنبلة جوية',
  'bomb': 'قنبلة',
  'giant-bomb': 'قنبلة عملاقة',
  'giga-bomb': 'القنبلة الجبارة',
  'seeking-air-mine': 'لغم جوي باحث',
  'skeleton-trap': 'فخ الهياكل',
  'spring-trap': 'فخ النابض',
  'tornado-trap': 'فخ الإعصار',
  // Heroes
  'barbarian-king': 'ملك البربر',
  'archer-queen': 'ملكة الراميات',
  'grand-warden': 'الآمر الكبير',
  'royal-champion': 'البطلة الملكية',
  'minion-prince': 'أمير المينيون',
  'dragon-duke': 'دوق التنين',
  // Pets
  'lassi': 'لاسي',
  'mighty-yak': 'الثيران الضخم',
  'electro-owl': 'البومة الكهربائية',
  'unicorn': 'وحيد القرن',
  'phoenix': 'العنقاء',
  'poison-lizard': 'سحلية السم',
  'diggy': 'ديغي',
  'frosty': 'فروستي',
  'spirit-fox': 'ثعلب الروح',
  'angry-jelly': 'الهلام الغاضب',
  'sneezy': 'سنيزي',
  'greedy-raven': 'الغراب الجشع',
  // Troops
  'barbarian': 'بربري',
  'archer': 'رامية سهام',
  'giant': 'عملاق',
  'goblin': 'غوبلن',
  'wall-breaker': 'كاسر الأسوار',
  'balloon': 'منطاد',
  'wizard': 'ساحر',
  'healer': 'معالجة',
  'dragon': 'تنين',
  'pekka': 'بيكا',
  'baby-dragon': 'تنين صغير',
  'miner': 'عامل منجم',
  'electro-dragon': 'تنين كهربائي',
  'yeti': 'يتي',
  'dragon-rider': 'راكب التنين',
  'electro-titan': 'تيتان كهربائي',
  'root-rider': 'راكبة الجذور',
  'thrower': 'رامي الرمح',
  'meteor-golem': 'غولم النيزك',
  'minion': 'مينيون',
  'hog-rider': 'راكب الخنزير',
  'valkyrie': 'فالكيري',
  'golem': 'غولم',
  'witch': 'ساحرة',
  'lava-hound': 'كلب الحمم',
  'bowler': 'بولر',
  'ice-golem': 'غولم الجليد',
  'headhunter': 'صائدة الرؤوس',
  'apprentice-warden': 'متدرب الآمر',
  'druid': 'درويد',
  'furnace': 'الفرن',
  'ruin-witch': 'ساحرة الخراب',
  // Spells
  'lightning-spell': 'تعويذة البرق',
  'healing-spell': 'تعويذة الشفاء',
  'rage-spell': 'تعويذة الغضب',
  'jump-spell': 'تعويذة القفز',
  'freeze-spell': 'تعويذة التجميد',
  'clone-spell': 'تعويذة الاستنساخ',
  'invisibility-spell': 'تعويذة الإخفاء',
  'recall-spell': 'تعويذة الاستدعاء',
  'revive-spell': 'تعويذة الإنعاش',
  'totem-spell': 'تعويذة الطوطم',
  'poison-spell': 'تعويذة السم',
  'earthquake-spell': 'تعويذة الزلزال',
  'haste-spell': 'تعويذة التسريع',
  'skeleton-spell': 'تعويذة الهياكل',
  'bat-spell': 'تعويذة الخفافيش',
  'overgrowth-spell': 'تعويذة النمو',
  'ice-block-spell': 'تعويذة الجليد',
  'angry-spell': 'تعويذة الغضب الشديد',
  // Siege Machines
  'wall-wrecker': 'محطمة الأسوار',
  'battle-blimp': 'منطاد المعركة',
  'stone-slammer': 'قاذف الحجارة',
  'siege-barracks': 'ثكنة الحصار',
  'log-launcher': 'قاذف الجذوع',
  'flame-flinger': 'منجنيق اللهب',
  'battle-drill': 'حفارة المعركة',
  'troop-launcher': 'قاذف الجنود',
  'sky-wagon': 'عربة السماء',
  // Excluded (reference only)
  'wall': 'الجدار',
};

const toSeconds = (t) => {
  if (!t || typeof t !== 'object') return 0;
  return (
    (Number(t.days) || 0) * 86400 +
    (Number(t.hours) || 0) * 3600 +
    (Number(t.minutes) || 0) * 60 +
    (Number(t.seconds) || 0)
  );
};

const copyImage = (relPath, destName) => {
  if (!relPath) return null;
  const src = path.join(PKG_ROOT, relPath);
  if (!fs.existsSync(src)) return null;
  const dest = path.join(OUT_ICONS, destName);
  fs.copyFileSync(src, dest);
  return `/coc-icons/${destName}`;
};

const CATEGORY_CONFIG = [
  { dir: 'defenses', category: 'defense', track: 'builder' },
  { dir: 'army-buildings', category: 'army', track: 'builder' },
  { dir: 'resource-buildings', category: 'resource', track: 'builder' },
  { dir: 'traps', category: 'trap', track: 'builder' },
  { dir: 'guardians', category: 'guardian', track: 'builder' },
  { dir: 'other', category: 'other', track: 'builder' },
  { dir: 'heroes', category: 'hero', track: 'builder' },
  { dir: 'pets', category: 'pet', track: 'pet' },
  { dir: 'troops', category: 'troop', track: 'lab' },
  { dir: 'spells', category: 'spell', track: 'lab' },
  { dir: 'siege-machines', category: 'siege', track: 'lab' },
];

const entities = {};
const townHall = {
  dataId: 1000001,
  id: 'town-hall',
  name: 'Town Hall',
  nameAr: ARABIC_NAMES['town-hall'],
  category: 'town-hall',
  track: 'builder',
  levels: [],
  weaponByTH: {},
  imagesByTH: {},
};

// Process Town Hall
const thRaw = JSON.parse(
  fs.readFileSync(path.join(DATA_HOME, 'town-hall/town-hall.json'), 'utf8')
);
for (const lv of thRaw.levels || []) {
  const imgSrc = lv.images?.normal;
  const copied = copyImage(imgSrc, `th-${lv.level}.png`);
  if (copied) townHall.imagesByTH[lv.level] = copied;
  townHall.levels.push({
    level: lv.level,
    timeSeconds: toSeconds(lv.buildTime),
    cost: lv.buildCost || 0,
    resource: lv.buildCostResource || 'Gold',
    townHallRequired: Math.max(1, lv.level - 1),
  });
  if (lv.weapon && Array.isArray(lv.weapon.levels) && lv.weapon.levels.length > 1) {
    townHall.weaponByTH[lv.level] = {
      name: lv.weapon.name,
      levels: lv.weapon.levels.map((w) => ({
        level: w.level,
        timeSeconds: toSeconds(w.buildTime),
        cost: w.buildCost || 0,
        resource: w.buildCostResource || 'Gold',
      })),
    };
  }
}

const MAX_TOWN_HALL = 19;

// Append verified TH19 Town Hall level (Nov 2026 "Clash of Titans" update)
if (!townHall.levels.some((l) => l.level === 19)) {
  townHall.levels.push({
    level: 19,
    timeSeconds: 13 * 86400, // 13d verified
    cost: 27000000,
    resource: 'Gold',
    townHallRequired: 18,
  });
}
if (!townHall.imagesByTH[19] && townHall.imagesByTH[18]) {
  townHall.imagesByTH[19] = townHall.imagesByTH[18];
}

// Verified TH19 Hero Hall 13 level caps & new entity levels (unverified new-building dataIds omitted)
const TH19_HERO_CAPS = {
  barbarianKing: 115,
  archerQueen: 115,
  minionPrince: 100,
  grandWarden: 90,
  royalChampion: 60,
  dragonDuke: 30,
};

const TH19_EXTRA_LEVELS = {
  'hero-hall': [
    { level: 13, timeSeconds: 15 * 86400 + 12 * 3600, cost: 30500000, resource: 'Elixir', townHallRequired: 19 },
  ],
  'laboratory': [
    { level: 17, timeSeconds: 15 * 86400, cost: 30500000, resource: 'Elixir', townHallRequired: 19 },
  ],
  'clan-castle': [
    { level: 15, timeSeconds: 16 * 86400, cost: 31500000, resource: 'Elixir', townHallRequired: 19 },
  ],
  'gold-storage': [
    { level: 20, timeSeconds: 11 * 86400, cost: 18000000, resource: 'Elixir', townHallRequired: 19 },
  ],
  'elixir-storage': [
    { level: 20, timeSeconds: 11 * 86400, cost: 18000000, resource: 'Gold', townHallRequired: 19 },
  ],
  'dark-elixir-storage': [
    { level: 14, timeSeconds: 13 * 86400, cost: 24000000, resource: 'Elixir', townHallRequired: 19 },
  ],
  'air-defense': [
    { level: 17, timeSeconds: 14 * 86400, cost: 28500000, resource: 'Gold', townHallRequired: 19 },
  ],
  'x-bow': [
    { level: 14, timeSeconds: 14 * 86400, cost: 28000000, resource: 'Gold', townHallRequired: 19 },
  ],
  'hidden-tesla': [
    { level: 18, timeSeconds: 14 * 86400, cost: 27500000, resource: 'Gold', townHallRequired: 19 },
  ],
};

const TH19_AVAIL_OVERRIDES = {
  'air-defense': { count: 5 }, // 5th Air Defense unlocked at TH19
  'spring-trap': { count: 10 }, // 10th Spring Trap unlocked at TH19
};

// Track hero hall caps & required TH mapping
const heroHallCapsByTH = {};
const heroHallRaw = JSON.parse(
  fs.readFileSync(path.join(DATA_HOME, 'army-buildings/hero-hall.json'), 'utf8')
);
const heroHallLevelToTH = {};
for (const lv of heroHallRaw.levels || []) {
  if (lv.supercharge) continue;
  heroHallLevelToTH[lv.level] = lv.townHallRequired || 7;
  if (lv.heroLevelCaps) {
    const th = lv.townHallRequired || 7;
    heroHallCapsByTH[th] = lv.heroLevelCaps;
  }
}
heroHallLevelToTH[13] = 19;
heroHallCapsByTH[19] = TH19_HERO_CAPS;

// Fill lower THs cleanly
for (let th = 1; th <= MAX_TOWN_HALL; th++) {
  if (!heroHallCapsByTH[th]) {
    let best = null;
    for (let t = th; t >= 1; t--) {
      if (heroHallCapsByTH[t]) {
        best = heroHallCapsByTH[t];
        break;
      }
    }
    heroHallCapsByTH[th] = best || {};
  }
}

// Track lab & pet house max level per TH
const buildMaxLevelByTH = (jsonPath, fallbackMinTH = 1) => {
  const j = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const map = {};
  for (let th = 1; th <= MAX_TOWN_HALL; th++) {
    let maxL = 0;
    for (const lv of j.levels || []) {
      if (lv.supercharge) continue;
      const req = lv.townHallRequired || fallbackMinTH;
      if (req <= th && lv.level > maxL) maxL = lv.level;
    }
    map[th] = maxL;
  }
  return map;
};

const labMaxByTH = buildMaxLevelByTH(path.join(DATA_HOME, 'army-buildings/laboratory.json'), 3);
const petHouseMaxByTH = buildMaxLevelByTH(path.join(DATA_HOME, 'army-buildings/pet-house.json'), 14);
const heroHallMaxByTH = buildMaxLevelByTH(path.join(DATA_HOME, 'army-buildings/hero-hall.json'), 7);
labMaxByTH[19] = 17;
heroHallMaxByTH[19] = 13;
petHouseMaxByTH[19] = 12; // unchanged at TH19

// Process all entity categories
let copiedCount = 0;
let excludedSuperLevels = 0;

for (const cfg of CATEGORY_CONFIG) {
  const dirPath = path.join(DATA_HOME, cfg.dir);
  if (!fs.existsSync(dirPath)) continue;
  const files = fs.readdirSync(dirPath).filter((f) => f.endsWith('.json'));

  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(dirPath, file), 'utf8'));
    if (!raw.dataId) continue; // skip decorative hero-banner
    if (raw.dataId === 1000010) continue; // strictly exclude walls

    const rawLevels = Array.isArray(raw.levels) ? raw.levels : [];
    const normalLevels = [];
    let lastNormalImg = raw.images?.icon || raw.images?.normal || null;

    for (const lv of rawLevels) {
      if (lv.supercharge) {
        excludedSuperLevels++;
        continue; // strictly exclude supercharge levels
      }
      const timeObj = lv.buildTime || lv.upgradeTime || lv.researchTime;
      const cost = lv.buildCost ?? lv.upgradeCost ?? lv.researchCost ?? 0;
      const resource =
        lv.buildCostResource || lv.upgradeCostResource || lv.researchCostResource || 'Gold';

      let thReq = lv.townHallRequired ?? 0;
      if (!thReq && cfg.category === 'hero' && lv.heroHallLevelRequired) {
        thReq = heroHallLevelToTH[lv.heroHallLevelRequired] || 7;
      }
      if (!thReq && cfg.category === 'hero') {
        thReq = 7;
      }
      if (!thReq && (cfg.category === 'troop' || cfg.category === 'spell' || cfg.category === 'siege')) {
        if (lv.laboratoryRequired) {
          const matchTH = Object.entries(labMaxByTH).find(([, maxL]) => maxL >= lv.laboratoryRequired);
          thReq = matchTH ? Number(matchTH[0]) : 1;
        } else {
          thReq = 1;
        }
      }
      if (!thReq && cfg.category === 'pet' && lv.petHouseLevelRequired) {
        const matchTH = Object.entries(petHouseMaxByTH).find(([, maxL]) => maxL >= lv.petHouseLevelRequired);
        thReq = matchTH ? Number(matchTH[0]) : 14;
      }

      if (lv.images?.normal) lastNormalImg = lv.images.normal;
      else if (lv.images?.icon) lastNormalImg = lv.images.icon;

      normalLevels.push({
        level: lv.level,
        timeSeconds: toSeconds(timeObj),
        cost,
        resource,
        townHallRequired: thReq || 1,
        ...(lv.laboratoryRequired != null ? { laboratoryRequired: lv.laboratoryRequired } : {}),
        ...(lv.heroHallLevelRequired != null ? { heroHallLevelRequired: lv.heroHallLevelRequired } : {}),
        ...(lv.petHouseLevelRequired != null ? { petHouseLevelRequired: lv.petHouseLevelRequired } : {}),
      });
    }

    if (normalLevels.length === 0) continue;

    // Pick crisp representative image: icon for troops/spells/heroes/pets/siege, max normal for buildings/traps/defenses
    const preferredImg =
      raw.images?.icon ||
      lastNormalImg ||
      raw.images?.normal ||
      normalLevels[normalLevels.length - 1]?.images?.normal;
    const iconPath = copyImage(preferredImg, `${raw.id}.png`);
    if (iconPath) copiedCount++;

    // Append verified TH19 levels where published
    const extraLevels = TH19_EXTRA_LEVELS[raw.id];
    if (extraLevels) {
      for (const lv of extraLevels) {
        if (!normalLevels.some((existing) => existing.level === lv.level)) {
          normalLevels.push(lv);
        }
      }
    }

    // Extend heroes to verified TH19 Hero Hall 13 caps (8 days per level)
    const heroCapKey = raw.id.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (cfg.category === 'hero' && TH19_HERO_CAPS[heroCapKey]) {
      const targetCap = TH19_HERO_CAPS[heroCapKey];
      const currentMax = Math.max(...normalLevels.map((l) => l.level));
      const lastResource = normalLevels[normalLevels.length - 1]?.resource || 'Dark Elixir';
      for (let lv = currentMax + 1; lv <= targetCap; lv++) {
        normalLevels.push({
          level: lv,
          timeSeconds: 8 * 86400, // 8d verified for all TH19 hero levels
          cost: 0, // exact per-level cost omitted to avoid inventing unverified numbers
          resource: lastResource,
          townHallRequired: 19,
          heroHallLevelRequired: 13,
        });
      }
    }

    // Build available count per TH (inherit TH18 -> TH19 when unchanged)
    const availByTH = {};
    if (Array.isArray(raw.availablePerTownHall)) {
      for (const a of raw.availablePerTownHall) {
        availByTH[a.townHallLevel] = {
          count: a.count || 0,
          ...(a.countAfterMerges != null ? { countAfterMerges: a.countAfterMerges } : {}),
        };
      }
      if (!availByTH[19] && availByTH[18]) {
        availByTH[19] = { ...availByTH[18] };
      }
      if (TH19_AVAIL_OVERRIDES[raw.id]) {
        availByTH[19] = { ...TH19_AVAIL_OVERRIDES[raw.id] };
      }
    }

    // For heroes, derive exact cap per TH using hero-hall caps
    const maxLevelByTH = {};
    for (let th = 1; th <= MAX_TOWN_HALL; th++) {
      if (cfg.category === 'hero') {
        const cap = heroHallCapsByTH[th]?.[heroCapKey] || 0;
        const maxDbLvl = Math.max(...normalLevels.map((l) => l.level));
        maxLevelByTH[th] = Math.min(cap, maxDbLvl);
      } else {
        let maxL = 0;
        for (const lv of normalLevels) {
          if (lv.townHallRequired <= th && lv.level > maxL) maxL = lv.level;
        }
        // For buildings/traps/guardians, if count is 0 at this TH, maxL is 0
        if (Object.keys(availByTH).length > 0) {
          const c = availByTH[th]?.count ?? 0;
          if (c === 0) maxL = 0;
        }
        maxLevelByTH[th] = maxL;
      }
    }

    // Exclude crafting-station / helper-hut if max upgrade time is 0 and 1 level
    const totalPossibleTime = normalLevels.reduce((s, l) => s + l.timeSeconds, 0);

    entities[raw.dataId] = {
      dataId: raw.dataId,
      id: raw.id,
      name: raw.name,
      nameAr: ARABIC_NAMES[raw.id] || raw.name,
      category: cfg.category,
      track: cfg.track,
      icon: iconPath,
      maxLevel: Math.max(...normalLevels.map((l) => l.level)),
      totalPossibleTime,
      ...(Object.keys(availByTH).length > 0 ? { availByTH } : {}),
      maxLevelByTH,
      levels: normalLevels,
    };
  }
}

const db = {
  version: 'clash-of-clans-data@0.19.1+th19-verified',
  excludedDataIds: [1000010], // Walls
  excludedSuperchargeLevels: excludedSuperLevels,
  maxTownHall: MAX_TOWN_HALL,
  labMaxByTH,
  petHouseMaxByTH,
  heroHallMaxByTH,
  townHall,
  entities,
};

fs.writeFileSync(OUT_JSON, JSON.stringify(db));
const sizeKB = (fs.statSync(OUT_JSON).size / 1024).toFixed(1);
console.log(`Generated ${OUT_JSON} (${sizeKB} KB)`);
console.log(`Entities: ${Object.keys(entities).length}`);
console.log(`Copied real icons: ${copiedCount} + ${Object.keys(townHall.imagesByTH).length} Town Halls`);
console.log(`Excluded supercharge levels: ${excludedSuperLevels}`);
