import assert from 'node:assert/strict';
import { calculateVillage, parseCoCExportJson, COC_DB, formatDurationAr, formatCountdown } from '../src/lib/cocEngine';
import type { RawCoCExport } from '../src/types/village';

const nowMs = Date.now();
const nowSec = Math.floor(nowMs / 1000);

// 1. Test real-format TH16 village with Walls (1000010), Supercharged building, active timers, merged defenses
const th16Sample: RawCoCExport = {
  tag: '#TESTTH16',
  timestamp: nowSec,
  buildings: [
    { data: 1000001, lvl: 16 }, // Town Hall 16
    { data: 1000010, lvl: 17, cnt: 325 }, // 325 Walls - MUST BE EXCLUDED!
    // Merged TH16 defenses (2 Ricochet Cannons consume 4 Cannons, 2 Multi-Archer consume 4 Archer Towers)
    { data: 1000085, lvl: 2, cnt: 2 }, // Ricochet Cannon max TH16 = 2
    { data: 1000008, lvl: 21, cnt: 3 }, // Remaining 3 Cannons max = 21
    { data: 1000084, lvl: 2, cnt: 2 }, // Multi-Archer Tower max TH16 = 2
    { data: 1000009, lvl: 21, cnt: 4 }, // Remaining 4 Archer Towers max = 21
    // Defense currently upgrading from 9 to 10 (max TH16 = 10), 2 days left
    { data: 1000027, lvl: 9, timer: 172800 }, // Inferno Tower 1 upgrading
    { data: 1000027, lvl: 9, cnt: 2 }, // 2 more Inferno Towers needing lvl 10
    // Supercharged building at max TH16 level with active supercharge timer -> MUST BE EXCLUDED from max time!
    { data: 1000004, lvl: 16, supercharge: 1, timer: 86400 }, // Gold Mine supercharging
    { data: 1000004, lvl: 16, cnt: 6 },
    // Eagle Artillery max TH16 = 7
    { data: 1000031, lvl: 7 },
    // Monolith lvl 2 (max TH16 = 3)
    { data: 1000077, lvl: 2 },
    // Lab lvl 14 (max TH16)
    { data: 1000007, lvl: 14 },
    // Hero Hall lvl 10 (max TH16)
    { data: 1000071, lvl: 10 },
    // Pet House lvl 10 (max TH16)
    { data: 1000068, lvl: 10 },
    // 5 Builder huts maxed
    { data: 1000015, lvl: 6, cnt: 5 },
  ],
  traps: [
    { data: 12000000, lvl: 12, cnt: 8 },
  ],
  heroes: [
    { data: 28000000, lvl: 90, timer: 43200 }, // BK upgrading 90->91 (12h left), max TH16 = 95
    { data: 28000001, lvl: 95 }, // AQ maxed at TH16
  ],
  units: [
    { data: 4000008, lvl: 10, timer: 259200 }, // Dragon upgrading 10->11 (3d left), max TH16 = 11
    { data: 4000000, lvl: 12 },
  ],
  spells: [
    { data: 26000002, lvl: 6 }, // Rage Spell max TH16
  ],
  pets: [
    { data: 73000003, lvl: 10, timer: 129600 }, // Unicorn upgrading 10->11 (1.5d left), max TH16 = 10/15
  ],
};

// Test JSON parsing
const parsed = parseCoCExportJson(JSON.stringify(th16Sample));
assert.equal(parsed.ok, true, 'Should parse valid TH16 JSON');

// Calculate with 0% Gold Pass and 6 builders
const calc0 = calculateVillage(th16Sample, { builders: 6, goldPass: 0 }, nowMs, nowMs);
// Calculate with 20% Gold Pass and 6 builders
const calc20 = calculateVillage(th16Sample, { builders: 6, goldPass: 20 }, nowMs, nowMs);
// Calculate with 0% Gold Pass and 5 builders
const calc5b = calculateVillage(th16Sample, { builders: 5, goldPass: 0 }, nowMs, nowMs);

console.log('=== TH16 TEST RESULTS ===');
console.log('TH:', calc0.townHallLevel, '| Tag:', calc0.tag);
console.log('Excluded Walls:', calc0.excludedWallsCount, '| Excluded Supercharge:', calc0.excludedSuperchargeCount);
console.log('Builder Raw Days (0%):', (calc0.builderTotalSecondsRaw / 86400).toFixed(2));
console.log('Builder Parallel 6b (0%):', formatDurationAr(calc0.maxTimeWithoutLabSeconds));
console.log('Builder Parallel 5b (0%):', formatDurationAr(calc5b.maxTimeWithoutLabSeconds));
console.log('Builder Parallel 6b (20%):', formatDurationAr(calc20.maxTimeWithoutLabSeconds));
console.log('Lab Days (0%):', (calc0.labTotalSeconds / 86400).toFixed(2));
console.log('Lab Days (20%):', (calc20.labTotalSeconds / 86400).toFixed(2));
console.log('Pet Days (0%):', (calc0.petHouseTotalSeconds / 86400).toFixed(2));
console.log('Max WITH Lab (0%, 6b):', formatDurationAr(calc0.maxTimeWithLabSeconds));
console.log('Max WITHOUT Lab (0%, 6b):', formatDurationAr(calc0.maxTimeWithoutLabSeconds));
console.log('Gold Pass Savings Builder (20%):', formatDurationAr(calc20.builderSavingsSeconds));
console.log('Active timers:', calc0.activeTimers.map(t => `${t.name} (${t.track}, super=${t.isSupercharge}): ${formatCountdown(t.initialRemainingSeconds)}`));
console.log('Progress %:', calc0.overallProgressPercent.toFixed(1) + '%');

// Verify invariants!
assert.equal(calc0.excludedWallsCount, 325, 'Must count & exclude 325 walls');
assert.equal(calc0.entities.some(e => e.dataId === 1000010), false, 'Walls must NOT appear in entity progress list');
assert.ok(calc0.maxTimeWithoutLabSeconds > 0, 'Builder max time must be > 0');
assert.ok(calc0.maxTimeWithLabSeconds >= calc0.maxTimeWithoutLabSeconds, 'With Lab must be >= Without Lab');
assert.ok(calc20.maxTimeWithoutLabSeconds < calc0.maxTimeWithoutLabSeconds, '20% Gold Pass must reduce unstarted builder time');
assert.ok(calc5b.maxTimeWithoutLabSeconds > calc0.maxTimeWithoutLabSeconds, '5 builders must take longer than 6 builders');

// Ensure supercharge timer is labeled supercharge and excluded from builder time
const superTimer = calc0.activeTimers.find(t => t.dataId === 1000004);
assert.ok(superTimer && superTimer.isSupercharge, 'Supercharge Gold Mine timer must be flagged as supercharge');

// Ensure merged defenses did NOT create phantom missing Cannons or Archer Towers!
const cannonRow = calc0.entities.find(e => e.dataId === 1000008);
const archerRow = calc0.entities.find(e => e.dataId === 1000009);
assert.equal(cannonRow?.missingCount, 0, 'Cannons must NOT be marked missing when merged into Ricochet Cannons');
assert.equal(archerRow?.missingCount, 0, 'Archer Towers must NOT be marked missing when merged into Multi-Archer Towers');
assert.equal(cannonRow?.remainingSecondsBase, 0, 'Maxed Cannons must have 0 remaining seconds');
assert.equal(archerRow?.remainingSecondsBase, 0, 'Maxed Archer Towers must have 0 remaining seconds');

// 2. Test TH17 Inferno Artillery weapon calculation (lvl 1 -> lvl 5)
const th17WeaponTest: RawCoCExport = {
  tag: '#TH17W',
  timestamp: nowSec,
  buildings: [
    { data: 1000001, lvl: 17, weapon: 1 }, // 6+7+8+10 = 31 days weapon upgrade remaining!
    { data: 1000010, lvl: 18, cnt: 325 },
  ],
};
const calc17 = calculateVillage(th17WeaponTest, { builders: 1, goldPass: 0 }, nowMs, nowMs);
const thRow = calc17.entities.find(e => e.dataId === 1000001);
console.log('\n=== TH17 WEAPON TEST ===');
console.log('TH17 weapon lvl:', calc17.townHallWeaponLevel, '/', calc17.townHallWeaponMax, 'remaining days:', (thRow!.remainingSecondsBase / 86400).toFixed(1));
assert.equal(thRow?.remainingSecondsBase, (6 + 7 + 8 + 10) * 86400, 'TH17 weapon 1->5 must equal 31 days exact');

// 3. Test maxed TH18 village (should yield 0s remaining everywhere!)
const maxedBuildings: { data: number; lvl: number; cnt?: number }[] = [
  { data: 1000001, lvl: 18 },
  { data: 1000010, lvl: 19, cnt: 325 },
];
const maxedHeroes: { data: number; lvl: number }[] = [];
const maxedUnits: { data: number; lvl: number }[] = [];
const maxedSpells: { data: number; lvl: number }[] = [];
const maxedSiege: { data: number; lvl: number }[] = [];
const maxedPets: { data: number; lvl: number }[] = [];
const maxedTraps: { data: number; lvl: number; cnt?: number }[] = [];
const maxedGuardians: { data: number; lvl: number; cnt?: number }[] = [];

for (const e of Object.values(COC_DB.entities)) {
  const maxL = e.maxLevelByTH['18'] || 0;
  if (maxL === 0) continue;
  const avail = e.availByTH?.['18'];
  const cnt = avail ? (avail.countAfterMerges ?? avail.count) : 1;
  if (cnt <= 0) continue;
  if (e.category === 'hero') maxedHeroes.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'troop') maxedUnits.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'spell') maxedSpells.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'siege') maxedSiege.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'pet') maxedPets.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'trap') maxedTraps.push({ data: e.dataId, lvl: maxL, cnt });
  else if (e.category === 'guardian') maxedGuardians.push({ data: e.dataId, lvl: maxL, cnt });
  else maxedBuildings.push({ data: e.dataId, lvl: maxL, cnt });
}

const maxTh18 = calculateVillage(
  {
    tag: '#MAXTH18',
    timestamp: nowSec,
    buildings: maxedBuildings,
    traps: maxedTraps,
    guardians: maxedGuardians,
    heroes: maxedHeroes,
    units: maxedUnits,
    spells: maxedSpells,
    siege_machines: maxedSiege,
    pets: maxedPets,
  },
  { builders: 6, goldPass: 0 },
  nowMs,
  nowMs
);

console.log('\n=== MAXED TH18 TEST ===');
console.log('Builder remaining sec:', maxTh18.maxTimeWithoutLabSeconds);
console.log('Lab remaining sec:', maxTh18.labTotalSeconds);
console.log('Pet remaining sec:', maxTh18.petHouseTotalSeconds);
console.log('Overall progress %:', maxTh18.overallProgressPercent.toFixed(2) + '%');
assert.equal(maxTh18.maxTimeWithoutLabSeconds, 0, 'Maxed TH18 must have 0s builder time remaining');
assert.equal(maxTh18.labTotalSeconds, 0, 'Maxed TH18 must have 0s lab time remaining');
assert.equal(maxTh18.petHouseTotalSeconds, 0, 'Maxed TH18 must have 0s pet time remaining');
assert.equal(Math.round(maxTh18.overallProgressPercent), 100, 'Maxed TH18 must be 100% complete');

// 4. Test invalid JSON error handling
const bad1 = parseCoCExportJson('');
const bad2 = parseCoCExportJson('{not json');
const bad3 = parseCoCExportJson('{"hello":"world"}');
assert.equal(bad1.ok, false);
assert.equal(bad2.ok, false);
assert.equal(bad3.ok, false);

// 5. Verify live timer ticking (10 seconds later!)
const calcLater = calculateVillage(th16Sample, { builders: 6, goldPass: 0 }, nowMs, nowMs + 10_000);
const bkBefore = Math.max(0, Math.round((calc0.activeTimers.find(t => t.dataId === 28000000)!.endTimeMs - nowMs) / 1000));
const bkAfter = Math.max(0, Math.round((calcLater.activeTimers.find(t => t.dataId === 28000000)!.endTimeMs - (nowMs + 10_000)) / 1000));
assert.equal(bkBefore - bkAfter, 10, 'Live countdown must decrease by exact 10 seconds');

// 6. Test case where Lab > Builders (so WITH LAB > WITHOUT LAB!)
const labBottleneckSample: RawCoCExport = {
  tag: '#LABMAX',
  timestamp: nowSec,
  buildings: maxedBuildings.filter(b => b.data !== 1000001).concat([{ data: 1000001, lvl: 18 }]),
  traps: maxedTraps,
  guardians: maxedGuardians,
  heroes: maxedHeroes,
  units: [{ data: 4000008, lvl: 1 }], // Only Dragon lvl 1 -> huge lab queue!
  spells: [{ data: 26000000, lvl: 1 }],
  siege_machines: maxedSiege,
  pets: maxedPets,
};
const calcLabBottleneck = calculateVillage(labBottleneckSample, { builders: 6, goldPass: 0 }, nowMs, nowMs);
console.log('\n=== LAB BOTTLENECK TEST ===');
console.log('WITHOUT Lab (Builders):', formatDurationAr(calcLabBottleneck.maxTimeWithoutLabSeconds));
console.log('WITH Lab (Parallel):', formatDurationAr(calcLabBottleneck.maxTimeWithLabSeconds));
console.log('Lab extra beyond builders:', formatDurationAr(calcLabBottleneck.labExtraBeyondBuildersSeconds));
assert.equal(calcLabBottleneck.maxTimeWithoutLabSeconds, 0);
assert.ok(calcLabBottleneck.maxTimeWithLabSeconds > 0, 'With Lab must reflect remaining Lab queue');
assert.equal(calcLabBottleneck.maxTimeWithLabSeconds, calcLabBottleneck.labTotalSeconds);

// 7. Test TH19 support (must NOT clamp to TH18!)
assert.equal(COC_DB.maxTownHall, 19, 'Database maxTownHall must be 19');
assert.equal(COC_DB.townHall.imagesByTH['19'], '/coc-icons/th-19-v2.jpg', 'TH19 must have its own dedicated image');
assert.notEqual(COC_DB.townHall.imagesByTH['19'], COC_DB.townHall.imagesByTH['18'], 'TH19 image must differ from TH18');
assert.equal(COC_DB.entities[28000000].maxLevelByTH['19'], 115, 'BK TH19 max must be 115');
assert.equal(COC_DB.entities[28000001].maxLevelByTH['19'], 115, 'AQ TH19 max must be 115');
assert.equal(COC_DB.entities[28000006].maxLevelByTH['19'], 100, 'MP TH19 max must be 100');
assert.equal(COC_DB.entities[28000002].maxLevelByTH['19'], 90, 'GW TH19 max must be 90');
assert.equal(COC_DB.entities[28000004].maxLevelByTH['19'], 60, 'RC TH19 max must be 60');
assert.equal(COC_DB.entities[28000007].maxLevelByTH['19'], 30, 'DD TH19 max must be 30');
assert.equal(COC_DB.entities[1000071].maxLevelByTH['19'], 13, 'Hero Hall TH19 max must be 13');
assert.equal(COC_DB.entities[1000007].maxLevelByTH['19'], 17, 'Lab TH19 max must be 17');
assert.equal(COC_DB.entities[1000014].maxLevelByTH['19'], 15, 'Clan Castle TH19 max must be 15');
assert.equal(COC_DB.entities[1000012].availByTH?.['19']?.count, 5, 'TH19 must allow 5 Air Defenses');
assert.equal(COC_DB.entities[1000012].maxLevelByTH['19'], 17, 'Air Defense TH19 max must be 17');
assert.equal(COC_DB.entities[1000021].maxLevelByTH['19'], 14, 'X-Bow TH19 max must be 14');
assert.equal(COC_DB.entities[1000019].maxLevelByTH['19'], 18, 'Hidden Tesla TH19 max must be 18');
assert.equal(COC_DB.entities[1000085].maxLevelByTH['19'], 5, 'Ricochet Cannon TH19 max must be 5');
assert.equal(COC_DB.entities[1000084].maxLevelByTH['19'], 5, 'Multi-Archer Tower TH19 max must be 5');
assert.equal(COC_DB.entities[1000079].maxLevelByTH['19'], 4, 'Multi-Gear Tower TH19 max must be 4');
assert.equal(COC_DB.entities[12000005].maxLevelByTH['19'], 14, 'Air Bomb TH19 max must be 14');
assert.equal(COC_DB.entities[1000004].maxLevelByTH['19'], 18, 'Gold Mine TH19 max must be 18');
assert.equal(COC_DB.entities[1000002].maxLevelByTH['19'], 18, 'Elixir Collector TH19 max must be 18');
assert.equal(COC_DB.entities[1000023].maxLevelByTH['19'], 12, 'DE Drill TH19 max must be 12');
assert.equal(COC_DB.entities[1000015].maxLevelByTH['19'], 9, "Builder's Hut TH19 max must be 9");
assert.equal(COC_DB.entities[107000001].maxLevelByTH['19'], 10, 'Smasher TH19 max must be 10');
assert.equal(COC_DB.entities[1000108].maxLevelByTH['19'], 2, 'Firecracker Tower TH19 max must be 2');
assert.equal(COC_DB.entities[1000108].availByTH?.['19']?.count, 2, 'TH19 must have 2 Firecracker Towers');
assert.equal(COC_DB.entities[1000108].icon, '/coc-icons/firecracker-tower.jpg', 'Firecracker Tower icon must exist');
assert.equal(COC_DB.entities[1000107].maxLevelByTH['19'], 2, 'Spiky Tower TH19 max must be 2');
assert.equal(COC_DB.entities[1000107].availByTH?.['19']?.count, 2, 'TH19 must have 2 Spiky Towers');
assert.equal(COC_DB.entities[1000107].icon, '/coc-icons/spiky-tower.jpg', 'Spiky Tower icon must exist');
assert.equal(COC_DB.entities[1000067].availByTH?.['18']?.count, 2, 'TH18 must still have 2 Scattershots');
assert.equal(COC_DB.entities[1000067].maxLevelByTH['18'], 7, 'TH18 Scattershot max must remain 7');
assert.equal(COC_DB.entities[1000067].availByTH?.['19']?.count, 0, 'TH19 must have 0 Scattershots (merged)');
assert.equal(COC_DB.entities[1000067].maxLevelByTH['19'], 0, 'TH19 Scattershot max must be 0');
assert.equal(COC_DB.entities[12000001].availByTH?.['19']?.count, 10, 'TH19 must allow 10 Spring Traps');

// Verify Firecracker Tower consumes 1 Archer Tower + 1 Scattershot each (no phantom missing defenses)
const fcMergeCheck = calculateVillage(
  {
    tag: '#FCMERGE',
    timestamp: nowSec,
    buildings: [
      { data: 1000001, lvl: 19 },
      { data: 1000108, lvl: 2, cnt: 2 },
      { data: 1000084, lvl: 5, cnt: 3 },
      { data: 1000079, lvl: 4, cnt: 1 },
    ],
  },
  { builders: 6, goldPass: 0 },
  nowMs,
  nowMs
);
const fcArcher = fcMergeCheck.entities.find(e => e.dataId === 1000009);
const fcScatter = fcMergeCheck.entities.find(e => e.dataId === 1000067);
assert.equal(fcArcher?.missingCount ?? 0, 0, 'Merged Firecracker Towers must consume remaining Archer Towers');
assert.equal(fcScatter?.missingCount ?? 0, 0, 'Merged Firecracker Towers must consume Scattershots');

// Maxed TH18 village upgraded to TH19 must show real remaining TH19 upgrades
const th19FromMax18 = calculateVillage(
  {
    tag: '#FRESH19',
    timestamp: nowSec,
    buildings: maxedBuildings.filter(b => b.data !== 1000001).concat([{ data: 1000001, lvl: 19 }]),
    traps: maxedTraps,
    guardians: maxedGuardians,
    heroes: maxedHeroes,
    units: maxedUnits,
    spells: maxedSpells,
    siege_machines: maxedSiege,
    pets: maxedPets,
  },
  { builders: 6, goldPass: 0 },
  nowMs,
  nowMs
);
console.log('\n=== TH19 FROM MAX TH18 TEST ===');
console.log('Detected TH:', th19FromMax18.townHallLevel);
console.log('Builder remaining (6b):', formatDurationAr(th19FromMax18.maxTimeWithoutLabSeconds));
console.log('Upgrades remaining:', th19FromMax18.totalUpgradesRemaining);
assert.equal(th19FromMax18.townHallLevel, 19, 'Must detect Town Hall 19 without clamping to 18');
assert.ok(th19FromMax18.maxTimeWithoutLabSeconds > 0, 'Fresh TH19 from max TH18 must have remaining upgrade time');

// Fully maxed TH19 (with 350 Level 20 Walls excluded) must yield 0s remaining!
const max19Buildings: { data: number; lvl: number; cnt?: number }[] = [
  { data: 1000001, lvl: 19 },
  { data: 1000010, lvl: 20, cnt: 350 },
];
const max19Heroes: { data: number; lvl: number }[] = [];
const max19Units: { data: number; lvl: number }[] = [];
const max19Spells: { data: number; lvl: number }[] = [];
const max19Siege: { data: number; lvl: number }[] = [];
const max19Pets: { data: number; lvl: number }[] = [];
const max19Traps: { data: number; lvl: number; cnt?: number }[] = [];
const max19Guardians: { data: number; lvl: number; cnt?: number }[] = [];

for (const e of Object.values(COC_DB.entities)) {
  const maxL = e.maxLevelByTH['19'] || 0;
  if (maxL === 0) continue;
  const avail = e.availByTH?.['19'];
  const cnt = avail ? (avail.countAfterMerges ?? avail.count) : 1;
  if (cnt <= 0) continue;
  if (e.category === 'hero') max19Heroes.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'troop') max19Units.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'spell') max19Spells.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'siege') max19Siege.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'pet') max19Pets.push({ data: e.dataId, lvl: maxL });
  else if (e.category === 'trap') max19Traps.push({ data: e.dataId, lvl: maxL, cnt });
  else if (e.category === 'guardian') max19Guardians.push({ data: e.dataId, lvl: maxL, cnt });
  else max19Buildings.push({ data: e.dataId, lvl: maxL, cnt });
}

const maxTh19 = calculateVillage(
  {
    tag: '#MAXTH19',
    timestamp: nowSec,
    buildings: max19Buildings,
    traps: max19Traps,
    guardians: max19Guardians,
    heroes: max19Heroes,
    units: max19Units,
    spells: max19Spells,
    siege_machines: max19Siege,
    pets: max19Pets,
  },
  { builders: 6, goldPass: 0 },
  nowMs,
  nowMs
);
console.log('\n=== MAXED TH19 TEST ===');
console.log('TH:', maxTh19.townHallLevel, '| Excluded Walls:', maxTh19.excludedWallsCount);
console.log('Builder remaining sec:', maxTh19.maxTimeWithoutLabSeconds, '| Progress:', maxTh19.overallProgressPercent.toFixed(2) + '%');
assert.equal(maxTh19.townHallLevel, 19);
assert.equal(maxTh19.excludedWallsCount, 350, 'Must exclude 350 Level 20 Walls');
assert.equal(maxTh19.maxTimeWithoutLabSeconds, 0, 'Maxed TH19 must have 0s builder time remaining');
assert.equal(maxTh19.labTotalSeconds, 0, 'Maxed TH19 must have 0s lab time remaining');
assert.equal(maxTh19.petHouseTotalSeconds, 0, 'Maxed TH19 must have 0s pet time remaining');
assert.equal(Math.round(maxTh19.overallProgressPercent), 100, 'Maxed TH19 must be 100% complete');

// 8. Verify Spell Factory 10 (confirmed from live screenshot) and Squad Barracks (TH8-TH19)
assert.equal(COC_DB.entities[1000020].maxLevelByTH['19'], 10, 'Spell Factory TH19 max must be 10');
assert.equal(COC_DB.entities[1000106].maxLevelByTH['8'], 1, 'Squad Barracks TH8 max must be 1');
assert.equal(COC_DB.entities[1000106].maxLevelByTH['18'], 11, 'Squad Barracks TH18 max must be 11');
assert.equal(COC_DB.entities[1000106].maxLevelByTH['19'], 12, 'Squad Barracks TH19 max must be 12');
assert.equal(COC_DB.entities[1000106].icon, '/coc-icons/squad-barracks.png', 'Squad Barracks icon must exist');

// 9. Verify real TH19 buildings (1000106/1000107/1000108) match by name & icon (NO missing/unmapped!)
const realTh19Check = calculateVillage(
  {
    tag: '#REAL19',
    timestamp: nowSec,
    buildings: [
      { data: 1000001, lvl: 19 },
      { data: 1000106, lvl: 5, timer: 5 * 86400 }, // Squad Barracks 5 -> 6
      { data: 1000107, lvl: 2, cnt: 2 }, // Spiky Tower max
      { data: 1000108, lvl: 1, timer: 4 * 86400 + 3 * 3600 }, // Firecracker Tower 1 -> 2
      { data: 1000108, lvl: 2, cnt: 1 }, // Firecracker Tower max
      { data: 1000084, lvl: 5, cnt: 3 },
      { data: 1000079, lvl: 4, cnt: 1 },
    ],
  },
  { builders: 6, goldPass: 0 },
  nowMs,
  nowMs
);
const fcRow = realTh19Check.entities.find((e) => e.dataId === 1000108);
const spikyRow = realTh19Check.entities.find((e) => e.dataId === 1000107);
const squadRow = realTh19Check.entities.find((e) => e.dataId === 1000106);
assert.equal(fcRow?.missingCount, 0, 'Real Firecracker Towers (1000108) must NOT show missing');
assert.equal(spikyRow?.missingCount, 0, 'Real Spiky Towers (1000107) must NOT show missing');
assert.equal(spikyRow?.isMaxed, true, 'Maxed Spiky Towers (1000107) must show Max');
assert.equal(squadRow?.missingCount, 0, 'Real Squad Barracks (1000106) must NOT show missing');
assert.equal(realTh19Check.unmappedItems.length, 0, 'Real 1000106/1000107/1000108 must all be mapped!');
assert.equal(
  realTh19Check.activeTimers.find((t) => t.dataId === 1000108)?.nameAr,
  'برج رامية المفرقعات',
  'Active Firecracker Tower timer must show Arabic name'
);
assert.equal(
  realTh19Check.activeTimers.find((t) => t.dataId === 1000106)?.nameAr,
  'ثكنات الفرق',
  'Active Squad Barracks timer must show Arabic name'
);

// 10. Verify 6/6 busy builders are NEVER dropped even if future buildings have unmapped JSON IDs
const live6BuildersSample: RawCoCExport = {
  tag: '#LIVE6B',
  timestamp: nowSec,
  buildings: [
    { data: 1000001, lvl: 19 },
    { data: 1000014, lvl: 14, timer: 2 * 86400 + 19 * 3600 }, // Clan Castle 2d 19h
    { data: 1000084, lvl: 4, timer: 9 * 86400 + 6 * 3600 }, // Multi-Archer Tower 9d 6h
    { data: 1000021, lvl: 13, timer: 10 * 86400 + 11 * 3600 }, // X-Bow 10d 11h
    { data: 1000021, lvl: 13, timer: 11 * 86400 + 17 * 3600 }, // X-Bow 11d 17h
    { data: 1000108, lvl: 1, timer: 4 * 86400 + 3 * 3600 }, // Firecracker Tower 4d 3h (mapped!)
    { data: 1000106, lvl: 11, timer: 5 * 86400 }, // Squad Barracks 5d (mapped!)
    { data: 1099903, lvl: 0, timer: 15 * 86400 }, // Hypothetical future unmapped building
  ],
};
const live6 = calculateVillage(live6BuildersSample, { builders: 6, goldPass: 0 }, nowMs, nowMs);
console.log('\n=== LIVE 6/6 + FUTURE UNMAPPED TEST ===');
console.log('Active builder timers captured:', live6.activeBuilderTimersCount);
console.log('Unmapped IDs captured:', live6.unmappedItems.map(u => u.dataId));
assert.equal(live6.activeBuilderTimersCount, 7, 'All 7 active timers (6 mapped + 1 unmapped) must be captured live');
assert.equal(live6.unmappedItems.length, 1, 'Only hypothetical future ID should remain unmapped');
assert.ok(live6.activeTimers.some(t => t.dataId === 1000108), 'Firecracker Tower timer must appear live');
assert.ok(live6.activeTimers.some(t => t.dataId === 1000106), 'Squad Barracks timer must appear live');
assert.ok(live6.activeTimers.some(t => t.dataId === 1099903), 'Unmapped future timer must still appear live');

console.log('\nALL REAL CALCULATION TESTS PASSED!');
