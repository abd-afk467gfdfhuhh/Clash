import React, { useMemo, useState } from 'react';
import { Maximize2, Hammer, FlaskConical, Sparkles, Clock } from 'lucide-react';
import { calculateVillage, getCountdownParts } from '../lib/cocEngine';
import type { ActiveTimer, VillageSlot } from '../types/village';
import { BuildingArt } from './BuildingArt';

interface MiniWidgetViewProps {
  villages: VillageSlot[];
  activeIndex: number;
  nowMs: number;
  onSelectVillage: (index: number) => void;
  onExitWidget: () => void;
}

interface WidgetEntry {
  villageName: string;
  thLevel: number;
  timer: ActiveTimer;
}

export const MiniWidgetView: React.FC<MiniWidgetViewProps> = ({
  villages,
  activeIndex,
  nowMs,
  onSelectVillage,
  onExitWidget,
}) => {
  const [scope, setScope] = useState<'active' | 'all'>('all');

  const entries = useMemo<WidgetEntry[]>(() => {
    const targets = scope === 'all' ? villages : [villages[activeIndex]].filter(Boolean);
    const list: WidgetEntry[] = [];
    const stableBucket = Math.floor(nowMs / 10000) * 10000;

    for (const v of targets) {
      if (!v.rawJson) continue;
      const calc = calculateVillage(
        v.rawJson,
        v.settings,
        v.importedAtMs ?? stableBucket,
        stableBucket
      );
      for (const timer of calc.activeTimers) {
        list.push({
          villageName: v.name,
          thLevel: calc.townHallLevel,
          timer,
        });
      }
    }

    // Soonest finishing first
    list.sort((a, b) => a.timer.endTimeMs - b.timer.endTimeMs);
    return list;
  }, [
    villages,
    activeIndex,
    scope,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    Math.floor(nowMs / 10000),
  ]);

  const activeVillages = villages.filter((v) => Boolean(v.rawJson));

  return (
    <div
      dir="rtl"
      className="min-h-dvh bg-[#0B0F1A] text-[#F8FAFC] flex flex-col items-center justify-start p-3 sm:p-6 pt-safe pb-safe"
    >
      <div className="w-full max-w-md space-y-3">
        {/* Compact Widget Card */}
        <section
          aria-label="الويدجت المصغّر للتطويرات"
          className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-4 shadow-2xl shadow-black/40"
        >
          {/* Widget Header */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#24324E]">
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#7DD3FC] truncate">
                تطويرات القرية الجارية
              </div>
              <div className="text-[11px] text-[#94A3B8] tabular-nums">
                {scope === 'all'
                  ? `${activeVillages.length} قرى مفعّلة`
                  : villages[activeIndex]?.name}
                <span className="mx-1.5 text-[#475569]">·</span>
                {entries.length} ترقية نشطة
              </div>
            </div>

            <button
              type="button"
              onClick={onExitWidget}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#38BDF8]/30 bg-[#080C15] px-3 py-1.5 text-xs font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/15 transition-colors whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>التطبيق</span>
            </button>
          </div>

          {/* Scope Toggle */}
          <div className="mt-3 flex items-center gap-1 p-1 rounded-xl bg-[#080C15] border border-[#24324E]">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`flex-1 min-h-[36px] rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                scope === 'all'
                  ? 'bg-gradient-to-l from-[#38BDF8] to-[#6366F1] text-white'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              كل القرى ({activeVillages.length})
            </button>
            <button
              type="button"
              onClick={() => setScope('active')}
              className={`flex-1 min-h-[36px] rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                scope === 'active'
                  ? 'bg-gradient-to-l from-[#38BDF8] to-[#6366F1] text-white'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {villages[activeIndex]?.name}
            </button>
          </div>

          {/* Quick Village Switcher when scoped to single village */}
          {scope === 'active' && activeVillages.length > 1 && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {activeVillages.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelectVillage(v.id)}
                  className={`min-h-[34px] px-3 rounded-lg text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors ${
                    v.id === activeIndex
                      ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#7DD3FC]'
                      : 'border-[#24324E] bg-[#080C15] text-[#94A3B8]'
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          )}

          {/* Active Timers Compact List */}
          <div className="mt-3 divide-y divide-[#24324E]/70">
            {entries.length === 0 ? (
              <div className="py-10 text-center">
                <Clock className="w-7 h-7 text-[#38BDF8]/40 mx-auto mb-2" />
                <p className="text-xs font-bold text-[#F8FAFC]">
                  لا توجد ترقيات جارية حالياً
                </p>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  استورد JSON من اللعبة لعرض عدّادات التطوير هنا مباشرة.
                </p>
              </div>
            ) : (
              entries.map((entry) => {
                const remSec = Math.max(
                  0,
                  Math.round((entry.timer.endTimeMs - nowMs) / 1000)
                );
                const finished = remSec <= 0;
                const parts = getCountdownParts(remSec);
                const TrackIcon =
                  entry.timer.track === 'lab'
                    ? FlaskConical
                    : entry.timer.track === 'pet'
                      ? Sparkles
                      : Hammer;

                return (
                  <div
                    key={`${entry.villageName}-${entry.timer.key}`}
                    className="py-2.5 flex items-center gap-3"
                  >
                    <BuildingArt
                      src={entry.timer.icon}
                      alt={entry.timer.nameAr}
                      category={entry.timer.category}
                      className="w-10 h-10 rounded-xl bg-[#080C15] border border-[#24324E] flex items-center justify-center overflow-hidden shrink-0"
                      imgClassName={
                        entry.timer.icon?.endsWith('.jpg')
                          ? 'w-full h-full object-cover'
                          : 'w-full h-full object-contain p-1'
                      }
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="text-xs font-bold text-[#F8FAFC] truncate">
                          {entry.timer.nameAr}
                        </div>
                        {finished ? (
                          <span className="text-xs font-semibold text-[#34D399] shrink-0">
                            منتهي
                          </span>
                        ) : (
                          <div
                            dir="rtl"
                            className="flex items-baseline gap-1 whitespace-nowrap shrink-0 tabular-nums"
                          >
                            {parts.tokens.map((tok) => (
                              <span
                                key={tok.unit}
                                className="inline-flex items-baseline gap-[1px]"
                              >
                                <span className="font-mono text-xs font-bold text-[#34D399]">
                                  {tok.value}
                                </span>
                                <span className="text-[10px] font-bold text-[#94A3B8]">
                                  {tok.unit}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#94A3B8] tabular-nums">
                        <TrackIcon className="w-3 h-3 text-[#38BDF8] shrink-0" />
                        <span className="truncate">
                          {scope === 'all' ? `${entry.villageName} · ` : ''}
                          {entry.timer.isSupercharge
                            ? `سوبر تشارج (${entry.timer.fromLevel})`
                            : `${entry.timer.fromLevel} ← ${entry.timer.toLevel}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Honest compact Home Screen tip */}
        <div className="rounded-2xl bg-[#131B2E] border border-[#24324E] p-3.5 text-[11px] text-[#94A3B8] leading-relaxed space-y-1.5">
          <div className="font-bold text-[#7DD3FC]">إضافته على الشاشة الرئيسية</div>
          <p>
            من هذه الصفحة اضغط «إضافة إلى الشاشة الرئيسية» في المتصفح لتفتح التطويرات المصغّرة
            مباشرة كاختصار مستقل، أو اضغط مطولاً على أيقونة التطبيق على أندرويد واختر
            «التطويرات الجارية».
          </p>
          <p className="text-[#64748B]">
            ملاحظة تقنية: الويدجت الحي المثبّت داخل سطح الشاشة الرئيسية نفسه (خارج المتصفح) لا
            تسمح به متصفحات أندرويد وآيفون لتطبيقات الويب (PWA)، بل يتطلب حزمة تطبيق أصلي (APK /
            IPA).
          </p>
        </div>
      </div>
    </div>
  );
};
