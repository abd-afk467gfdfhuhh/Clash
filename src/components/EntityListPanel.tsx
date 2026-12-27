import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2 } from 'lucide-react';
import { CATEGORY_LABELS_AR, COC_DB, formatDurationAr } from '../lib/cocEngine';
import type { EntityCategory, EntityProgressRow, VillageCalculation } from '../types/village';
import { BuildingArt, ROYAL_ART } from './BuildingArt';

interface EntityListPanelProps {
  calc: VillageCalculation;
  mode: 'buildings' | 'lab';
}

const BUILDING_CATEGORIES: EntityCategory[] = [
  'town-hall',
  'defense',
  'hero',
  'army',
  'resource',
  'trap',
  'guardian',
  'other',
];

const LAB_CATEGORIES: EntityCategory[] = ['troop', 'spell', 'siege', 'pet'];

export const EntityListPanel: React.FC<EntityListPanelProps> = ({ calc, mode }) => {
  const allowedCats = mode === 'buildings' ? BUILDING_CATEGORIES : LAB_CATEGORIES;
  const [selectedCat, setSelectedCat] = useState<'all' | EntityCategory>('all');
  const [onlyRemaining, setOnlyRemaining] = useState(false);
  const [query, setQuery] = useState('');

  const availableCats = useMemo(() => {
    const present = new Set(calc.entities.map((e) => e.category));
    return allowedCats.filter((c) => present.has(c));
  }, [calc.entities, allowedCats]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = calc.entities.filter((row) => {
      if (!allowedCats.includes(row.category)) return false;
      if (selectedCat !== 'all' && row.category !== selectedCat) return false;
      if (onlyRemaining && row.isMaxed && row.upgradingCount === 0) return false;
      if (
        q &&
        !row.nameAr.toLowerCase().includes(q) &&
        !row.name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    // Show remaining/upgrading items first, followed by maxed items clearly labeled ماكس
    return items.sort((a, b) => {
      const aDone = a.isMaxed && a.upgradingCount === 0 ? 1 : 0;
      const bDone = b.isMaxed && b.upgradingCount === 0 ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return 0;
    });
  }, [calc.entities, allowedCats, selectedCat, onlyRemaining, query]);

  const bannerArt = mode === 'buildings' ? ROYAL_ART.defense : ROYAL_ART.laboratory;
  const sectionTitle =
    mode === 'buildings' ? 'المباني والدفاعات والأبطال والفخاخ' : 'المختبر والحيوانات الأليفة';

  const renderLevelSummary = (row: EntityProgressRow) => {
    if (row.category === 'town-hall' && calc.townHallWeaponMax === null) {
      return `مستوى ${calc.townHallLevel} / ${COC_DB.maxTownHall}`;
    }
    if (row.expectedCount === 1) {
      return `مستوى ${row.levels[0] ?? 0} / ${row.maxLevelForTH}`;
    }
    if (row.minLevel === row.maxCurrentLevel) {
      return `${row.expectedCount}× مستوى ${row.minLevel} / ${row.maxLevelForTH}`;
    }
    return `${row.expectedCount}× مستوى ${row.minLevel}–${row.maxCurrentLevel} / ${row.maxLevelForTH}`;
  };

  return (
    <section aria-label={sectionTitle} className="space-y-4">
      {/* Header strip with illustration */}
      <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 flex items-center justify-between gap-4 shadow-lg shadow-black/20">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-[#F8FAFC]">{sectionTitle}</h2>
          <p className="text-xs text-[#94A3B8] mt-1 tabular-nums">
            {mode === 'buildings'
              ? 'صور المباني الحقيقية مع أوقات الترقية المتبقية (بدون الجدران والسوبر تشارج)'
              : 'ترقيات القوات والتعاويذ وآلات الحصار في المختبر، والحيوانات الأليفة في بيت الحيوانات'}
          </p>
        </div>
        <div className="w-16 h-16 rounded-2xl bg-[#080C15] border border-[#24324E] overflow-hidden shrink-0 hidden sm:block">
          <img
            src={bannerArt}
            alt={sectionTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Controls: Search + Remaining toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#94A3B8] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم العربي أو الإنجليزي..."
            className="w-full min-h-[44px] rounded-xl bg-[#131B2E] border border-[#24324E] pr-10 pl-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#131B2E] border border-[#24324E] shrink-0">
          <button
            type="button"
            onClick={() => setOnlyRemaining(true)}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              onlyRemaining
                ? 'bg-gradient-to-l from-[#38BDF8] to-[#6366F1] text-white'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            المتبقي فقط
          </button>
          <button
            type="button"
            onClick={() => setOnlyRemaining(false)}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              !onlyRemaining
                ? 'bg-gradient-to-l from-[#38BDF8] to-[#6366F1] text-white'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            الكل
          </button>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 min-w-max pb-1">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
              selectedCat === 'all'
                ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#7DD3FC]'
                : 'bg-[#131B2E] border-[#24324E] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#38BDF8]/40'
            }`}
          >
            الكل
          </button>
          {availableCats.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                selectedCat === cat
                  ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-[#7DD3FC]'
                  : 'bg-[#131B2E] border-[#24324E] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#38BDF8]/40'
              }`}
            >
              {CATEGORY_LABELS_AR[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Entity Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] py-12 px-6 text-center">
          <CheckCircle2 className="w-8 h-8 text-[#34D399] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#F8FAFC]">
            {onlyRemaining
              ? 'جميع العناصر في هذا التصنيف مكتملة بالكامل!'
              : 'لا توجد نتائج مطابقة للبحث.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((row) => {
            const pct =
              row.totalPossibleAtTH > 0
                ? Math.min(100, (row.completedSecondsAtTH / row.totalPossibleAtTH) * 100)
                : 100;

            return (
              <article
                key={row.dataId}
                className="rounded-2xl bg-[#131B2E] border border-[#24324E] p-4 flex items-center gap-3.5 hover:border-[#38BDF8]/40 hover:bg-[#18223A]/80 transition-colors"
              >
                <BuildingArt
                  src={row.icon}
                  alt={row.nameAr}
                  category={row.category}
                  className="w-16 h-16 rounded-xl bg-[#080C15] border border-[#24324E] flex items-center justify-center overflow-hidden shrink-0"
                  imgClassName={
                    row.icon?.endsWith('.jpg')
                      ? 'w-full h-full object-cover'
                      : 'w-full h-full object-contain p-1'
                  }
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#F8FAFC] truncate">{row.nameAr}</h3>
                      <div className="text-[11px] text-[#94A3B8] truncate tabular-nums">
                        {CATEGORY_LABELS_AR[row.category]}
                        <span className="mx-1.5 text-[#475569]">·</span>
                        {renderLevelSummary(row)}
                      </div>
                    </div>

                    <div className="text-left shrink-0 tabular-nums">
                      {row.category === 'town-hall' &&
                      row.isMaxed &&
                      calc.townHallLevel < COC_DB.maxTownHall ? (
                        <span className="text-xs font-bold text-[#FBBF24]">
                          متاح TH{calc.townHallLevel + 1}
                        </span>
                      ) : row.isMaxed ? (
                        <span className="text-xs font-bold text-[#34D399]">ماكس</span>
                      ) : (
                        <span className="text-xs font-bold text-[#7DD3FC]">
                          {formatDurationAr(row.remainingSecondsDiscounted)}
                        </span>
                      )}
                    </div>
                  </div>

                  {row.missingCount > 0 && (
                    <div className="mt-1 text-[11px] text-[#FBBF24]">
                      ينقصك {row.missingCount} لم يُبنَ بعد عند TH{calc.townHallLevel}
                    </div>
                  )}

                  {row.upgradingCount > 0 && (
                    <div className="mt-1 text-[11px] text-[#34D399]">
                      قيد الترقية حالياً ({row.upgradingCount})
                    </div>
                  )}

                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#080C15] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-[#34D399] via-[#38BDF8] to-[#6366F1] transition-all duration-300"
                      style={{ width: `${row.isMaxed ? 100 : Math.max(2, pct)}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
