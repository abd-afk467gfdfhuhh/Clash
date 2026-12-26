import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2 } from 'lucide-react';
import { CATEGORY_LABELS_AR, formatDurationAr } from '../lib/cocEngine';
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
  const [onlyRemaining, setOnlyRemaining] = useState(true);
  const [query, setQuery] = useState('');

  const availableCats = useMemo(() => {
    const present = new Set(calc.entities.map((e) => e.category));
    return allowedCats.filter((c) => present.has(c));
  }, [calc.entities, allowedCats]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return calc.entities.filter((row) => {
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
  }, [calc.entities, allowedCats, selectedCat, onlyRemaining, query]);

  const bannerArt = mode === 'buildings' ? ROYAL_ART.defense : ROYAL_ART.laboratory;
  const sectionTitle =
    mode === 'buildings' ? 'المباني والدفاعات والأبطال والفخاخ' : 'المختبر والحيوانات الأليفة';

  const renderLevelSummary = (row: EntityProgressRow) => {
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
      {/* Header strip with royal illustration */}
      <div className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/20 p-5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-[#F5EFE0]">{sectionTitle}</h2>
          <p className="text-xs text-[#B8A88A] mt-1 tabular-nums">
            {mode === 'buildings'
              ? 'صور المباني الحقيقية مع أوقات الترقية المتبقية (بدون الجدران والسوبر تشارج)'
              : 'ترقيات القوات والتعاويذ وآلات الحصار في المختبر، والحيوانات الأليفة في بيت الحيوانات'}
          </p>
        </div>
        <div className="w-16 h-16 rounded-2xl bg-[#090807] border border-[#D4AF37]/20 p-1.5 shrink-0 hidden sm:block">
          <img
            src={bannerArt}
            alt={sectionTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* Controls: Search + Remaining toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#B8A88A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم العربي أو الإنجليزي..."
            className="w-full min-h-[44px] rounded-xl bg-[#14110E] border border-[#D4AF37]/20 pr-10 pl-4 text-sm text-[#F5EFE0] placeholder:text-[#7A6E58] focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#14110E] border border-[#D4AF37]/15 shrink-0">
          <button
            type="button"
            onClick={() => setOnlyRemaining(true)}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              onlyRemaining
                ? 'bg-[#D4AF37] text-[#090807]'
                : 'text-[#B8A88A] hover:text-[#F5EFE0]'
            }`}
          >
            المتبقي فقط
          </button>
          <button
            type="button"
            onClick={() => setOnlyRemaining(false)}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              !onlyRemaining
                ? 'bg-[#D4AF37] text-[#090807]'
                : 'text-[#B8A88A] hover:text-[#F5EFE0]'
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
                ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F0CE6E]'
                : 'bg-[#14110E] border-[#D4AF37]/15 text-[#B8A88A] hover:text-[#F5EFE0]'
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
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F0CE6E]'
                  : 'bg-[#14110E] border-[#D4AF37]/15 text-[#B8A88A] hover:text-[#F5EFE0]'
              }`}
            >
              {CATEGORY_LABELS_AR[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Entity Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/15 py-12 px-6 text-center">
          <CheckCircle2 className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#F5EFE0]">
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
                className="rounded-2xl bg-[#14110E] border border-[#D4AF37]/15 p-4 flex items-center gap-3.5 hover:border-[#D4AF37]/35 transition-colors"
              >
                <BuildingArt
                  src={row.icon}
                  alt={row.nameAr}
                  category={row.category}
                  className="w-16 h-16 rounded-xl bg-[#090807] border border-[#D4AF37]/15 flex items-center justify-center overflow-hidden shrink-0"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#F5EFE0] truncate">{row.nameAr}</h3>
                      <div className="text-[11px] text-[#B8A88A] truncate tabular-nums">
                        {CATEGORY_LABELS_AR[row.category]}
                        <span className="mx-1.5 text-[#D4AF37]/40">·</span>
                        {renderLevelSummary(row)}
                      </div>
                    </div>

                    <div className="text-left shrink-0 tabular-nums">
                      {row.isMaxed ? (
                        <span className="text-xs font-bold text-[#F0CE6E]">ماكس</span>
                      ) : (
                        <span className="text-xs font-bold text-[#F0CE6E]">
                          {formatDurationAr(row.remainingSecondsDiscounted)}
                        </span>
                      )}
                    </div>
                  </div>

                  {row.missingCount > 0 && (
                    <div className="mt-1 text-[11px] text-[#D4AF37]">
                      ينقصك {row.missingCount} لم يُبنَ بعد عند TH{calc.townHallLevel}
                    </div>
                  )}

                  {row.upgradingCount > 0 && (
                    <div className="mt-1 text-[11px] text-[#F0CE6E]">
                      قيد الترقية حالياً ({row.upgradingCount})
                    </div>
                  )}

                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#090807] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D4AF37] transition-all duration-300"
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
