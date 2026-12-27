import React from 'react';
import { Hammer, FlaskConical, Sparkles, Clock, Bell, BellOff, RefreshCw } from 'lucide-react';
import { formatTargetDateAr, getCountdownParts } from '../lib/cocEngine';
import type { ActiveTimer, VillageCalculation } from '../types/village';
import { BuildingArt } from './BuildingArt';

interface BuilderTimersPanelProps {
  calc: VillageCalculation;
  nowMs: number;
  limit?: number;
  onShowAll?: () => void;
  onQuickSync?: () => void;
  notificationsEnabled?: boolean;
  onToggleNotifications?: () => void;
  leadMinutes?: number;
}

function formatAgeAr(exportMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - exportMs) / 1000));
  if (diffSec < 60) return 'الآن';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return mins === 1 ? 'منذ دقيقة' : mins === 2 ? 'منذ دقيقتين' : `منذ ${mins} د`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? 'منذ ساعة' : hours === 2 ? 'منذ ساعتين' : `منذ ${hours} س`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'منذ يوم' : days === 2 ? 'منذ يومين' : `منذ ${days} يوم`;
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
    <div className="flex items-center gap-3.5 py-3.5 border-b border-[#24324E]/70 last:border-b-0">
      <BuildingArt
        src={timer.icon}
        alt={timer.nameAr}
        category={timer.category}
        className="w-12 h-12 rounded-xl bg-[#080C15] border border-[#24324E] flex items-center justify-center overflow-hidden shrink-0"
        imgClassName={
          timer.icon?.endsWith('.jpg')
            ? 'w-full h-full object-cover'
            : 'w-full h-full object-contain p-1'
        }
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-sm font-bold text-[#F8FAFC] truncate">{timer.nameAr}</div>
          {isFinished ? (
            <div className="text-sm font-semibold text-[#34D399] whitespace-nowrap shrink-0">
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
                  <span className="font-mono text-sm sm:text-base font-bold text-[#34D399]">
                    {tok.value}
                  </span>
                  <span className="text-xs font-bold text-[#94A3B8]">
                    {tok.unit}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#94A3B8] tabular-nums">
          <span>
            {timer.isSupercharge
              ? `سوبر تشارج (مستوى ${timer.fromLevel})`
              : `مستوى ${timer.fromLevel} ← ${timer.toLevel}`}
          </span>
          <span aria-hidden="true" className="text-[#475569]">
            ·
          </span>
          <span className={timer.track === 'lab' ? 'text-[#7DD3FC]' : timer.track === 'pet' ? 'text-[#C4B5FD]' : 'text-[#FBBF24]'}>
            {timer.track === 'lab'
              ? 'المختبر'
              : timer.track === 'pet'
                ? 'بيت الحيوانات'
                : 'بنّاء'}
          </span>
          {!isFinished && (
            <>
              <span aria-hidden="true" className="text-[#475569]">
                ·
              </span>
              <span>{formatTargetDateAr(timer.endTimeMs)}</span>
            </>
          )}
        </div>

        {timer.isSupercharge && (
          <div className="mt-1 text-[11px] text-[#64748B]">
            ترقية سوبر تشارج (مستثناة من حساب وقت الماكس)
          </div>
        )}

        <div className="mt-2 h-1.5 w-full rounded-full bg-[#080C15] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isFinished
                ? 'bg-[#34D399]/60'
                : 'bg-gradient-to-l from-[#34D399] via-[#38BDF8] to-[#6366F1]'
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
  onQuickSync,
  notificationsEnabled = false,
  onToggleNotifications,
  leadMinutes = 10,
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
      className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 shadow-lg shadow-black/20"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#24324E]">
        <div>
          <h2 className="text-lg font-bold text-[#F8FAFC]">عدّادات العمال المباشرة</h2>
          <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
            <span className="text-[#34D399] font-semibold">
              {activeBuildersNow.length} / {calc.settings.builders} عمال مشغولون
            </span>
            <span className="mx-1.5 text-[#475569]">·</span>
            <span>{idleBuilders > 0 ? `${idleBuilders} بنّاء متاح` : 'الكل مشغول'}</span>
            <span className="mx-1.5 text-[#475569]">·</span>
            <span>المختبر: {activeLabNow.length > 0 ? 'يعمل' : 'متاح'}</span>
            <span className="mx-1.5 text-[#475569]">·</span>
            <span>الحيوانات: {activePetNow.length > 0 ? 'يعمل' : 'متاح'}</span>
          </p>
          <p className="text-[11px] text-[#64748B] mt-1 tabular-nums">
            آخر تحديث من ملف اللعبة: <span className="text-[#94A3B8] font-semibold">{formatAgeAr(calc.exportTimestampMs, nowMs)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#94A3B8] tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <Hammer className="w-3.5 h-3.5 text-[#FBBF24]" />
            {calc.activeBuilderTimersCount}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5 text-[#38BDF8]" />
            {calc.activeLabTimersCount}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#A78BFA]" />
            {calc.activePetTimersCount}
          </span>
          {onQuickSync && (
            <button
              type="button"
              onClick={onQuickSync}
              className="min-h-[34px] inline-flex items-center gap-1.5 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-2.5 text-[11px] font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/25 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تحديث سريع</span>
            </button>
          )}
          {onToggleNotifications && (
            <button
              type="button"
              onClick={onToggleNotifications}
              title={
                notificationsEnabled
                  ? `إيقاف تنبيه قبل ${leadMinutes} دقائق`
                  : `تفعيل تنبيه قبل ${leadMinutes} دقائق`
              }
              className={`min-h-[34px] inline-flex items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                notificationsEnabled
                  ? 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399] hover:bg-[#34D399]/25'
                  : 'border-[#24324E] bg-[#080C15] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#38BDF8]/40'
              }`}
            >
              {notificationsEnabled ? (
                <Bell className="w-3.5 h-3.5" />
              ) : (
                <BellOff className="w-3.5 h-3.5" />
              )}
              <span>تنبيه {leadMinutes}د</span>
            </button>
          )}
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="py-10 text-center">
          <Clock className="w-8 h-8 text-[#38BDF8]/40 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#F8FAFC]">
            لا توجد ترقيات جارية في ملف التصدير الحالي
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">
            عند بدء ترقية جديدة داخل اللعبة: انسخ «تصدير البيانات» من إعدادات اللعبة ثم اضغط «تحديث سريع».
          </p>
        </div>
      ) : (
        <div className="divide-y-0">
          {displayed.map((t) => (
            <TimerRow key={t.key} timer={t} nowMs={nowMs} />
          ))}
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-[#24324E]/60 text-[11px] text-[#64748B] leading-relaxed">
        ملاحظة: شركة Supercell لا تتيح مزامنة تلقائية لمؤقتات العمال؛ عند بدء أي ترقية جديدة انسخ JSON من إعدادات اللعبة واضغط «تحديث سريع».
      </div>

      {limit && calc.activeTimers.length > limit && onShowAll && (
        <button
          type="button"
          onClick={onShowAll}
          className="mt-3 w-full min-h-[44px] rounded-xl border border-[#38BDF8]/30 bg-[#18223A] text-sm font-semibold text-[#7DD3FC] hover:bg-[#38BDF8]/15 transition-colors"
        >
          عرض جميع العدّادات ({calc.activeTimers.length})
        </button>
      )}
    </section>
  );
};
