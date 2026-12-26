import React from 'react';
import { Hammer, FlaskConical, Sparkles, Clock } from 'lucide-react';
import { formatTargetDateAr, getCountdownParts } from '../lib/cocEngine';
import type { ActiveTimer, VillageCalculation } from '../types/village';
import { BuildingArt } from './BuildingArt';

interface BuilderTimersPanelProps {
  calc: VillageCalculation;
  nowMs: number;
  limit?: number;
  onShowAll?: () => void;
}

const TimerRow: React.FC<{ timer: ActiveTimer; nowMs: number }> = ({ timer, nowMs }) => {
  const remainingSec = Math.max(0, Math.round((timer.endTimeMs - nowMs) / 1000));
  const isFinished = remainingSec <= 0;
  const parts = getCountdownParts(remainingSec);
  const elapsedFraction =
    timer.initialRemainingSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((timer.initialRemainingSeconds - remainingSec) / timer.initialRemainingSeconds) * 100
          )
        )
      : 100;

  return (
    <div className="flex items-center gap-3.5 py-3.5 border-b border-[#D4AF37]/10 last:border-b-0">
      <BuildingArt
        src={timer.icon}
        alt={timer.nameAr}
        category={timer.category}
        className="w-12 h-12 rounded-xl bg-[#090807] border border-[#D4AF37]/20 flex items-center justify-center overflow-hidden shrink-0"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-sm font-bold text-[#F5EFE0] truncate">{timer.nameAr}</div>
          {isFinished ? (
            <div className="text-sm font-semibold text-[#B8A88A] whitespace-nowrap shrink-0">
              منتهي
            </div>
          ) : (
            <div
              dir="rtl"
              className="flex items-baseline gap-1.5 whitespace-nowrap shrink-0 tabular-nums"
            >
              {parts.tokens.map((tok) => (
                <span
                  key={tok.unit}
                  className="inline-flex items-baseline gap-[1px]"
                >
                  <span className="font-mono text-sm sm:text-base font-bold text-[#F0CE6E]">
                    {tok.value}
                  </span>
                  <span className="text-xs font-bold text-[#F5EFE0]/85">
                    {tok.unit}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#B8A88A] tabular-nums">
          <span>
            {timer.isSupercharge
              ? `سوبر تشارج (مستوى ${timer.fromLevel})`
              : `مستوى ${timer.fromLevel} ← ${timer.toLevel}`}
          </span>
          <span aria-hidden="true" className="text-[#D4AF37]/40">
            ·
          </span>
          <span>
            {timer.track === 'lab'
              ? 'المختبر'
              : timer.track === 'pet'
                ? 'بيت الحيوانات'
                : 'بنّاء'}
          </span>
          {!isFinished && (
            <>
              <span aria-hidden="true" className="text-[#D4AF37]/40">
                ·
              </span>
              <span>{formatTargetDateAr(timer.endTimeMs)}</span>
            </>
          )}
        </div>

        {timer.isSupercharge && (
          <div className="mt-1 text-[11px] text-[#B8A88A]">
            ترقية سوبر تشارج (مستثناة من حساب وقت الماكس)
          </div>
        )}

        <div className="mt-2 h-1.5 w-full rounded-full bg-[#090807] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isFinished ? 'bg-[#B8A88A]/50' : 'bg-[#D4AF37]'
            }`}
            style={{ width: `${Math.max(4, elapsedFraction)}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export const BuilderTimersPanel: React.FC<BuilderTimersPanelProps> = ({
  calc,
  nowMs,
  limit,
  onShowAll,
}) => {
  const activeBuildersNow = calc.activeTimers.filter(
    (t) => t.track === 'builder' && t.endTimeMs > nowMs
  );
  const activeLabNow = calc.activeTimers.filter(
    (t) => t.track === 'lab' && t.endTimeMs > nowMs
  );
  const activePetNow = calc.activeTimers.filter(
    (t) => t.track === 'pet' && t.endTimeMs > nowMs
  );

  const idleBuilders = Math.max(0, calc.settings.builders - activeBuildersNow.length);
  const displayed = limit ? calc.activeTimers.slice(0, limit) : calc.activeTimers;

  return (
    <section
      aria-label="عدّادات العمال بالثواني"
      className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/20 p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/15">
        <div>
          <h2 className="text-lg font-bold text-[#F5EFE0]">عدّادات العمال المباشرة</h2>
          <p className="text-xs text-[#B8A88A] mt-0.5 tabular-nums">
            <span className="text-[#F0CE6E] font-semibold">
              {activeBuildersNow.length} / {calc.settings.builders} عمال مشغولون
            </span>
            <span className="mx-1.5 text-[#D4AF37]/40">·</span>
            <span>{idleBuilders > 0 ? `${idleBuilders} بنّاء متاح` : 'الكل مشغول'}</span>
            <span className="mx-1.5 text-[#D4AF37]/40">·</span>
            <span>المختبر: {activeLabNow.length > 0 ? 'يعمل' : 'متاح'}</span>
            <span className="mx-1.5 text-[#D4AF37]/40">·</span>
            <span>الحيوانات: {activePetNow.length > 0 ? 'يعمل' : 'متاح'}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#B8A88A] tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <Hammer className="w-3.5 h-3.5 text-[#D4AF37]" />
            {calc.activeBuilderTimersCount}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5 text-[#D4AF37]" />
            {calc.activeLabTimersCount}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            {calc.activePetTimersCount}
          </span>
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="py-10 text-center">
          <Clock className="w-8 h-8 text-[#D4AF37]/40 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#F5EFE0]">
            لا توجد ترقيات جارية في ملف التصدير الحالي
          </p>
          <p className="text-xs text-[#B8A88A] mt-1">
            عند استيراد JSON أثناء عمل العمال أو المختبر ستظهر هنا العدّادات بالثانية تلقائياً.
          </p>
        </div>
      ) : (
        <div className="divide-y-0">
          {displayed.map((t) => (
            <TimerRow key={t.key} timer={t} nowMs={nowMs} />
          ))}
        </div>
      )}

      {limit && calc.activeTimers.length > limit && onShowAll && (
        <button
          type="button"
          onClick={onShowAll}
          className="mt-4 w-full min-h-[44px] rounded-xl border border-[#D4AF37]/25 bg-[#1B1713] text-sm font-semibold text-[#F0CE6E] hover:bg-[#D4AF37]/10 transition-colors"
        >
          عرض جميع العدّادات ({calc.activeTimers.length})
        </button>
      )}
    </section>
  );
};
