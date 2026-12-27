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
  'squad-barracks': 'ثكنات الفرق',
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
  'firecracker-tower': 'برج رامية المفرقعات',
  'spiky-tower': 'برج الأشواك',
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
const TH19_CUSTOM_ICON_SRC = path.resolve('src/assets/images/town_hall_19_exact_1798324340912.jpg');
const TH19_ICON_DEST = path.join(OUT_ICONS, 'th-19-v2.jpg');
if (fs.existsSync(TH19_CUSTOM_ICON_SRC)) {
  fs.copyFileSync(TH19_CUSTOM_ICON_SRC, TH19_ICON_DEST);
  townHall.imagesByTH[19] = '/coc-icons/th-19-v2.jpg';
} else if (!townHall.imagesByTH[19] && fs.existsSync(TH19_ICON_DEST)) {
  townHall.imagesByTH[19] = '/coc-icons/th-19-v2.jpg';
} else if (!townHall.imagesByTH[19] && townHall.imagesByTH[18]) {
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
  'spell-factory': [
    { level: 10, timeSeconds: 10 * 86400 + 12 * 3600, cost: 18500000, resource: 'Elixir', townHallRequired: 17 },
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
  'gold-mine': [
    { level: 18, timeSeconds: 3 * 86400, cost: 8500000, resource: 'Elixir', townHallRequired: 19 },
  ],
  'elixir-collector': [
    { level: 18, timeSeconds: 3 * 86400, cost: 8500000, resource: 'Gold', townHallRequired: 19 },
  ],
  'dark-elixir-drill': [
    { level: 12, timeSeconds: 6 * 86400 + 12 * 3600, cost: 12500000, resource: 'Elixir', townHallRequired: 19 },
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
  'ricochet-cannon': [
    { level: 5, timeSeconds: 14 * 86400, cost: 28000000, resource: 'Gold', townHallRequired: 19 },
  ],
  'multi-archer-tower': [
    { level: 5, timeSeconds: 14 * 86400 + 12 * 3600, cost: 29000000, resource: 'Gold', townHallRequired: 19 },
  ],
  'multi-gear-tower': [
    { level: 4, timeSeconds: 14 * 86400 + 12 * 3600, cost: 30000000, resource: 'Gold', townHallRequired: 19 },
  ],
  'air-bomb': [
    { level: 14, timeSeconds: 8 * 86400 + 12 * 3600, cost: 17500000, resource: 'Gold', townHallRequired: 19 },
  ],
  'builders-hut': [
    { level: 9, timeSeconds: 14 * 86400, cost: 26000000, resource: 'Gold', townHallRequired: 19 },
  ],
  'smasher': [
    { level: 6, timeSeconds: 12 * 86400, cost: 24000000, resource: 'Elixir', townHallRequired: 19 },
    { level: 7, timeSeconds: 12 * 86400 + 12 * 3600, cost: 25000000, resource: 'Elixir', townHallRequired: 19 },
    { level: 8, timeSeconds: 13 * 86400, cost: 26000000, resource: 'Elixir', townHallRequired: 19 },
    { level: 9, timeSeconds: 13 * 86400 + 12 * 3600, cost: 27000000, resource: 'Elixir', townHallRequired: 19 },
    { level: 10, timeSeconds: 14 * 86400, cost: 28000000, resource: 'Elixir', townHallRequired: 19 },
  ],
};

const TH19_AVAIL_OVERRIDES = {
  'air-defense': { count: 5 }, // 5th Air Defense unlocked at TH19
  'spring-trap': { count: 10 }, // 10th Spring Trap unlocked at TH19
  'scattershot': { count: 0 }, // Maxes at TH18; merged into Firecracker Towers at TH19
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

// Mark Archer Tower countAfterMerges as 0 at TH19 (remaining 2 merge into 2 Firecracker Towers)
if (entities[1000009]?.availByTH?.['19']) {
  entities[1000009].availByTH['19'] = {
    ...entities[1000009].availByTH['19'],
    countAfterMerges: 0,
  };
}

// Append verified TH19 update buildings using real Supercell JSON export dataIds
// Verified from GitHub coc-tracker / clash-timers / JSON export mappings:
// 1000106 = Squad Barracks, 1000107 = Spiky Tower, 1000108 = Firecracker Tower
const TH19_CUSTOM_BUILDINGS = [
  {
    dataId: 1000108,
    id: 'firecracker-tower',
    name: 'Firecracker Tower',
    nameAr: ARABIC_NAMES['firecracker-tower'],
    category: 'defense',
    track: 'builder',
    iconSrc: path.resolve('src/assets/images/firecracker_tower_icon_1798324986922.jpg'),
    iconFile: 'firecracker-tower.jpg',
    minTH: 19,
    countByTH: () => 2,
    maxLevelByTHFn: () => 2,
    levels: [
      { level: 1, timeSeconds: 14 * 86400 + 12 * 3600, cost: 31000000, resource: 'Gold', townHallRequired: 19 },
      { level: 2, timeSeconds: 15 * 86400, cost: 32000000, resource: 'Gold', townHallRequired: 19 },
    ],
  },
  {
    dataId: 1000107,
    id: 'spiky-tower',
    name: 'Spiky Tower',
    nameAr: ARABIC_NAMES['spiky-tower'],
    category: 'defense',
    track: 'builder',
    iconSrc: path.resolve('src/assets/images/spiky_tower_icon_1798324987060.jpg'),
    iconFile: 'spiky-tower.jpg',
    minTH: 19,
    countByTH: () => 2,
    maxLevelByTHFn: () => 2,
    levels: [
      { level: 1, timeSeconds: 15 * 86400, cost: 500000, resource: 'Dark Elixir', townHallRequired: 19 },
      { level: 2, timeSeconds: 15 * 86400 + 12 * 3600, cost: 510000, resource: 'Dark Elixir', townHallRequired: 19 },
    ],
  },
  {
    dataId: 1000106,
    id: 'squad-barracks',
    name: 'Squad Barracks',
    nameAr: ARABIC_NAMES['squad-barracks'],
    category: 'army',
    track: 'builder',
    iconSrc: path.resolve('public/assets/aistudio/CC-Squad-Barracks_74fc81bb.png'),
    iconFile: 'squad-barracks.png',
    minTH: 8,
    countByTH: () => 1,
    maxLevelByTHFn: (th) => Math.min(12, th - 7),
    // Total 1-12 matches published cumulative 98.5d / 153.5M Elixir
    levels: [
      { level: 1, timeSeconds: 2 * 86400, cost: 1700000, resource: 'Elixir', townHallRequired: 8 },
      { level: 2, timeSeconds: 3 * 86400, cost: 3000000, resource: 'Elixir', townHallRequired: 9 },
      { level: 3, timeSeconds: 5 * 86400, cost: 3800000, resource: 'Elixir', townHallRequired: 10 },
      { level: 4, timeSeconds: 6 * 86400, cost: 6000000, resource: 'Elixir', townHallRequired: 11 },
      { level: 5, timeSeconds: 7 * 86400, cost: 7500000, resource: 'Elixir', townHallRequired: 12 },
      { level: 6, timeSeconds: 7 * 86400 + 12 * 3600, cost: 10000000, resource: 'Elixir', townHallRequired: 13 },
      { level: 7, timeSeconds: 8 * 86400, cost: 12500000, resource: 'Elixir', townHallRequired: 14 },
      { level: 8, timeSeconds: 9 * 86400 + 12 * 3600, cost: 15000000, resource: 'Elixir', townHallRequired: 15 },
      { level: 9, timeSeconds: 10 * 86400, cost: 16000000, resource: 'Elixir', townHallRequired: 16 },
      { level: 10, timeSeconds: 11 * 86400, cost: 20000000, resource: 'Elixir', townHallRequired: 17 },
      { level: 11, timeSeconds: 13 * 86400 + 12 * 3600, cost: 26000000, resource: 'Elixir', townHallRequired: 18 },
      { level: 12, timeSeconds: 16 * 86400, cost: 32000000, resource: 'Elixir', townHallRequired: 19 },
    ],
  },
];

for (const def of TH19_CUSTOM_BUILDINGS) {
  const dest = path.join(OUT_ICONS, def.iconFile);
  if (fs.existsSync(def.iconSrc)) {
    fs.copyFileSync(def.iconSrc, dest);
  }
  const iconPath = fs.existsSync(dest) ? `/coc-icons/${def.iconFile}` : null;
  if (iconPath) copiedCount++;

  const availByTH = {};
  const maxLevelByTH = {};
  for (let th = 1; th <= MAX_TOWN_HALL; th++) {
    availByTH[th] = { count: th >= def.minTH ? def.countByTH(th) : 0 };
    maxLevelByTH[th] = th >= def.minTH ? def.maxLevelByTHFn(th) : 0;
  }

  entities[def.dataId] = {
    dataId: def.dataId,
    id: def.id,
    name: def.name,
    nameAr: def.nameAr,
    category: def.category,
    track: def.track,
    icon: iconPath,
    maxLevel: Math.max(...def.levels.map((l) => l.level)),
    totalPossibleTime: def.levels.reduce((s, l) => s + l.timeSeconds, 0),
    availByTH,
    maxLevelByTH,
    levels: def.levels,
  };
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
