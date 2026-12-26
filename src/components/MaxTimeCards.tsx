import React from 'react';
import {
  formatDurationAr,
  formatTargetDateAr,
  getMonthsDaysAr,
} from '../lib/cocEngine';
import type { VillageCalculation } from '../types/village';
import { ROYAL_ART } from './BuildingArt';

interface MaxTimeCardsProps {
  calc: VillageCalculation;
}

export const MaxTimeCards: React.FC<MaxTimeCardsProps> = ({ calc }) => {
  const labIsLonger = calc.labTotalSeconds > calc.maxTimeWithoutLabSeconds;
  const petIsLonger =
    calc.petHouseTotalSeconds > calc.maxTimeWithoutLabSeconds &&
    calc.petHouseTotalSeconds >= calc.labTotalSeconds;

  const totalSavings =
    Math.max(calc.builderSavingsSeconds, calc.labSavingsSeconds, calc.petHouseSavingsSeconds);

  return (
    <section aria-label="حساب وقت الماكس" className="space-y-4">
      {/* Primary Dual Max Time Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Card 1: Max Time WITHOUT Laboratory (Builders only) */}
        <article className="relative overflow-hidden rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 flex flex-col justify-between shadow-lg shadow-black/20">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#94A3B8] mb-1">
                وقت الماكس بدون المختبر
                <span className="mx-1.5 text-[#475569]">·</span>
                <span className="tabular-nums text-[#7DD3FC]">{calc.settings.builders} عمال</span>
              </div>
              <div className="text-2xl sm:text-4xl font-extrabold text-[#F8FAFC] tabular-nums leading-tight">
                {formatDurationAr(calc.maxTimeWithoutLabSeconds)}
              </div>
              <div className="mt-2 text-xs text-[#94A3B8] tabular-nums">
                {calc.maxTimeWithoutLabSeconds > 0 ? (
                  <>
                    حوالي {getMonthsDaysAr(calc.maxTimeWithoutLabSeconds)}
                    <span className="mx-1.5 text-[#475569]">·</span>
                    الانتهاء: <span className="text-[#34D399] font-semibold">{formatTargetDateAr(calc.finishWithoutLabMs)}</span>
                  </>
                ) : (
                  <span className="text-[#34D399] font-semibold">جميع المباني والأبطال والفخاخ ماكس!</span>
                )}
              </div>
            </div>

            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#080C15] border border-[#24324E] overflow-hidden shrink-0">
              <img
                src={ROYAL_ART.builder}
                alt="كوخ البنّاء"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Progress Bar & Raw Details */}
          <div className="mt-5 pt-4 border-t border-[#24324E] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">إنجاز العمال (المباني والأبطال والفخاخ)</span>
              <span className="font-mono font-semibold text-[#38BDF8] tabular-nums">
                {calc.builderProgressPercent.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#080C15] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#38BDF8] to-[#6366F1] transition-all duration-300"
                style={{ width: `${Math.min(100, calc.builderProgressPercent)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8] tabular-nums">
              <span>إجمالي ساعات العمل الخام: {formatDurationAr(calc.builderTotalSecondsRaw)}</span>
              {calc.settings.goldPass > 0 && (
                <span className="text-[#FBBF24]">
                  توفير الجولد باس ({calc.settings.goldPass}%): {formatDurationAr(calc.builderSavingsSeconds)}
                </span>
              )}
            </div>
          </div>
        </article>

        {/* Card 2: Max Time WITH Laboratory (True parallel completion) */}
        <article className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#18223A] via-[#131B2E] to-[#1A1B3A] border border-[#38BDF8]/35 p-5 sm:p-6 flex flex-col justify-between shadow-lg shadow-[#38BDF8]/10">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#7DD3FC] mb-1">
                وقت الماكس مع المختبر
                <span className="mx-1.5 text-[#38BDF8]/40">·</span>
                شامل القوات والتعاويذ والحيوانات
              </div>
              <div className="text-2xl sm:text-4xl font-extrabold text-[#38BDF8] tabular-nums leading-tight">
                {formatDurationAr(calc.maxTimeWithLabSeconds)}
              </div>
              <div className="mt-2 text-xs text-[#94A3B8] tabular-nums">
                {calc.maxTimeWithLabSeconds > 0 ? (
                  <>
                    حوالي {getMonthsDaysAr(calc.maxTimeWithLabSeconds)}
                    <span className="mx-1.5 text-[#475569]">·</span>
                    الانتهاء: <span className="text-[#F8FAFC] font-semibold">{formatTargetDateAr(calc.finishWithLabMs)}</span>
                  </>
                ) : (
                  <span className="text-[#34D399] font-semibold">القرية مكتملة بالكامل بدون جدران وسوبر تشارج!</span>
                )}
              </div>
            </div>

            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#080C15] border border-[#38BDF8]/30 overflow-hidden shrink-0">
              <img
                src={ROYAL_ART.laboratory}
                alt="المختبر الملكي"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#24324E] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#94A3B8]">إنجاز المختبر (القوات والتعاويذ والآلات)</span>
              <span className="font-mono font-semibold text-[#34D399] tabular-nums">
                {calc.labProgressPercent.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#080C15] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#34D399] to-[#38BDF8] transition-all duration-300"
                style={{ width: `${Math.min(100, calc.labProgressPercent)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8] tabular-nums">
              <span>وقت المختبر وحده: {formatDurationAr(calc.labTotalSeconds)}</span>
              <span>
                {petIsLonger
                  ? `بيت الحيوانات أطول بـ ${formatDurationAr(calc.petExtraBeyondBuildersSeconds)}`
                  : labIsLonger
                    ? `المختبر أطول بـ ${formatDurationAr(calc.labExtraBeyondBuildersSeconds)}`
                    : calc.labTotalSeconds > 0
                      ? 'ينتهي المختبر بالتوازي قبل العمال'
                      : 'المختبر مكتمل'}
              </span>
            </div>
          </div>
        </article>
      </div>

      {/* Compact Breakdown Strip (Unboxed typographic grid — zero pills) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl bg-[#131B2E] border border-[#24324E] p-4 sm:p-5">
        <div>
          <div className="text-xs text-[#94A3B8]">إجمالي الإنجاز (TH{calc.townHallLevel})</div>
          <div className="mt-1 text-xl font-bold text-[#34D399] tabular-nums font-mono">
            {calc.overallProgressPercent.toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="text-xs text-[#94A3B8]">الترقيات المتبقية</div>
          <div className="mt-1 text-xl font-bold text-[#F8FAFC] tabular-nums font-mono">
            {calc.totalUpgradesRemaining.toLocaleString('en-US')}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#94A3B8]">وقت بيت الحيوانات</div>
          <div className="mt-1 text-base sm:text-lg font-bold text-[#7DD3FC] tabular-nums truncate">
            {formatDurationAr(calc.petHouseTotalSeconds)}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#94A3B8]">المستثنى من الحساب</div>
          <div className="mt-1 text-sm sm:text-base font-semibold text-[#94A3B8] tabular-nums">
            الجدران ({calc.excludedWallsCount}) · سوبر تشارج ({calc.excludedSuperchargeCount})
          </div>
        </div>
      </div>

      {calc.settings.goldPass > 0 && totalSavings > 0 && (
        <p className="text-xs text-[#94A3B8] px-1">
          تم احتساب خصم الجولد باس بنسبة{' '}
          <span className="text-[#FBBF24] font-bold tabular-nums">{calc.settings.goldPass}%</span>{' '}
          على الترقيات القادمة فقط (أما العدّادات الجارية حالياً فتُحسب بوقتها الفعلي المتبقي من اللعبة).
        </p>
      )}
    </section>
  );
};
