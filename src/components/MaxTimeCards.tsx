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
        <article className="relative overflow-hidden rounded-3xl bg-[#14110E] border border-[#D4AF37]/20 p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#B8A88A] mb-1">
                وقت الماكس بدون المختبر
                <span className="mx-1.5 text-[#D4AF37]/40">·</span>
                <span className="tabular-nums">{calc.settings.builders} عمال</span>
              </div>
              <div className="text-2xl sm:text-4xl font-extrabold text-[#F5EFE0] tabular-nums leading-tight">
                {formatDurationAr(calc.maxTimeWithoutLabSeconds)}
              </div>
              <div className="mt-2 text-xs text-[#B8A88A] tabular-nums">
                {calc.maxTimeWithoutLabSeconds > 0 ? (
                  <>
                    حوالي {getMonthsDaysAr(calc.maxTimeWithoutLabSeconds)}
                    <span className="mx-1.5 text-[#D4AF37]/40">·</span>
                    الانتهاء: <span className="text-[#F0CE6E] font-semibold">{formatTargetDateAr(calc.finishWithoutLabMs)}</span>
                  </>
                ) : (
                  <span className="text-[#F0CE6E] font-semibold">جميع المباني والأبطال والفخاخ ماكس!</span>
                )}
              </div>
            </div>

            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#090807] border border-[#D4AF37]/20 p-1.5 shrink-0">
              <img
                src={ROYAL_ART.builder}
                alt="كوخ البنّاء"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Progress Bar & Raw Details */}
          <div className="mt-5 pt-4 border-t border-[#D4AF37]/10 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#B8A88A]">إنجاز العمال (المباني والأبطال والفخاخ)</span>
              <span className="font-mono font-semibold text-[#F0CE6E] tabular-nums">
                {calc.builderProgressPercent.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#090807] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D4AF37] transition-all duration-300"
                style={{ width: `${Math.min(100, calc.builderProgressPercent)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8A88A] tabular-nums">
              <span>إجمالي ساعات العمل الخام: {formatDurationAr(calc.builderTotalSecondsRaw)}</span>
              {calc.settings.goldPass > 0 && (
                <span className="text-[#F0CE6E]">
                  توفير الجولد باس ({calc.settings.goldPass}%): {formatDurationAr(calc.builderSavingsSeconds)}
                </span>
              )}
            </div>
          </div>
        </article>

        {/* Card 2: Max Time WITH Laboratory (True parallel completion) */}
        <article className="relative overflow-hidden rounded-3xl bg-[#181410] border border-[#D4AF37]/40 p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#F0CE6E] mb-1">
                وقت الماكس مع المختبر
                <span className="mx-1.5 text-[#D4AF37]/50">·</span>
                شامل القوات والتعاويذ والحيوانات
              </div>
              <div className="text-2xl sm:text-4xl font-extrabold text-[#F0CE6E] tabular-nums leading-tight">
                {formatDurationAr(calc.maxTimeWithLabSeconds)}
              </div>
              <div className="mt-2 text-xs text-[#B8A88A] tabular-nums">
                {calc.maxTimeWithLabSeconds > 0 ? (
                  <>
                    حوالي {getMonthsDaysAr(calc.maxTimeWithLabSeconds)}
                    <span className="mx-1.5 text-[#D4AF37]/40">·</span>
                    الانتهاء: <span className="text-[#F5EFE0] font-semibold">{formatTargetDateAr(calc.finishWithLabMs)}</span>
                  </>
                ) : (
                  <span className="text-[#F0CE6E] font-semibold">القرية مكتملة بالكامل بدون جدران وسوبر تشارج!</span>
                )}
              </div>
            </div>

            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#090807] border border-[#D4AF37]/30 p-1.5 shrink-0">
              <img
                src={ROYAL_ART.laboratory}
                alt="المختبر الملكي"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#D4AF37]/15 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#B8A88A]">إنجاز المختبر (القوات والتعاويذ والآلات)</span>
              <span className="font-mono font-semibold text-[#F0CE6E] tabular-nums">
                {calc.labProgressPercent.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#090807] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F0CE6E] transition-all duration-300"
                style={{ width: `${Math.min(100, calc.labProgressPercent)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8A88A] tabular-nums">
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl bg-[#14110E] border border-[#D4AF37]/15 p-4 sm:p-5">
        <div>
          <div className="text-xs text-[#B8A88A]">إجمالي الإنجاز (TH{calc.townHallLevel})</div>
          <div className="mt-1 text-xl font-bold text-[#F5EFE0] tabular-nums font-mono">
            {calc.overallProgressPercent.toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="text-xs text-[#B8A88A]">الترقيات المتبقية</div>
          <div className="mt-1 text-xl font-bold text-[#F5EFE0] tabular-nums font-mono">
            {calc.totalUpgradesRemaining.toLocaleString('en-US')}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#B8A88A]">وقت بيت الحيوانات</div>
          <div className="mt-1 text-base sm:text-lg font-bold text-[#F5EFE0] tabular-nums truncate">
            {formatDurationAr(calc.petHouseTotalSeconds)}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#B8A88A]">المستثنى من الحساب</div>
          <div className="mt-1 text-sm sm:text-base font-semibold text-[#B8A88A] tabular-nums">
            الجدران ({calc.excludedWallsCount}) · سوبر تشارج ({calc.excludedSuperchargeCount})
          </div>
        </div>
      </div>

      {calc.settings.goldPass > 0 && totalSavings > 0 && (
        <p className="text-xs text-[#B8A88A] px-1">
          تم احتساب خصم الجولد باس بنسبة{' '}
          <span className="text-[#F0CE6E] font-bold tabular-nums">{calc.settings.goldPass}%</span>{' '}
          على الترقيات القادمة فقط (أما العدّادات الجارية حالياً فتُحسب بوقتها الفعلي المتبقي من اللعبة).
        </p>
      )}
    </section>
  );
};
