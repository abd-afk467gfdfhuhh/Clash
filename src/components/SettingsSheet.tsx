import React, { useState } from 'react';
import { Hammer, Crown, Upload, Trash2, Check, Copy, Bell, BellOff } from 'lucide-react';
import { formatDurationAr } from '../lib/cocEngine';
import type { NotificationPrefs } from '../lib/upgradeNotifications';
import type {
  GoldPassTier,
  UnmappedExportEntry,
  VillageSettings,
  VillageSlot,
} from '../types/village';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsSheetProps {
  village: VillageSlot;
  unmappedItems?: UnmappedExportEntry[];
  notificationPrefs: NotificationPrefs;
  notificationPermission: 'granted' | 'denied' | 'default' | 'unsupported';
  onToggleNotifications: (enabled: boolean) => void;
  onTestNotification: () => Promise<boolean>;
  onUpdateSettings: (settings: VillageSettings, applyAll: boolean) => void;
  onRename: (name: string) => void;
  onOpenImport: () => void;
  onOpenWidget?: () => void;
  onClearVillage: () => void;
}

const GOLD_PASS_OPTIONS: { value: GoldPassTier; label: string; hint: string }[] = [
  { value: 0, label: 'بدون', hint: '0% خصم' },
  { value: 10, label: '10%', hint: 'المستوى 1' },
  { value: 15, label: '15%', hint: 'المستوى 2' },
  { value: 20, label: '20%', hint: 'الحد الأقصى' },
];

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  village,
  unmappedItems = [],
  notificationPrefs,
  notificationPermission,
  onToggleNotifications,
  onTestNotification,
  onUpdateSettings,
  onRename,
  onOpenImport,
  onOpenWidget,
  onClearVillage,
}) => {
  const [nameInput, setNameInput] = useState(village.name);
  const [applyAllFeedback, setApplyAllFeedback] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedIds, setCopiedIds] = useState(false);
  const [testState, setTestState] = useState<'idle' | 'sending' | 'sent' | 'denied'>('idle');

  const handleSendTest = async () => {
    setTestState('sending');
    const ok = await onTestNotification();
    setTestState(ok ? 'sent' : 'denied');
    window.setTimeout(() => setTestState('idle'), 3500);
  };

  const handleCopyUnmapped = async () => {
    const text = unmappedItems
      .map(
        (u) =>
          `${u.group}: id=${u.dataId}, lvl=${u.level}, cnt=${u.count}, timer=${u.timer}`
      )
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIds(true);
      setTimeout(() => setCopiedIds(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleBuildersChange = (count: number) => {
    onUpdateSettings({ ...village.settings, builders: count }, false);
  };

  const handleGoldPassChange = (tier: GoldPassTier) => {
    onUpdateSettings({ ...village.settings, goldPass: tier }, false);
  };

  const handleApplyToAll = () => {
    onUpdateSettings(village.settings, true);
    setApplyAllFeedback(true);
    setTimeout(() => setApplyAllFeedback(false), 2000);
  };

  const saveName = () => {
    const trimmed = nameInput.trim();
    if (trimmed) onRename(trimmed.slice(0, 24));
  };

  return (
    <section aria-label="إعدادات القرية" className="max-w-3xl mx-auto space-y-5">
      {/* Builders Count */}
      <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 shadow-lg shadow-black/20">
        <div className="flex items-center gap-2.5 mb-1">
          <Hammer className="w-5 h-5 text-[#38BDF8]" />
          <h2 className="text-lg font-bold text-[#F8FAFC]">عدد العمال</h2>
        </div>
        <p className="text-xs text-[#94A3B8] mb-4">
          اختر عدد العمال الفعّالين في «{village.name}» (بما في ذلك بوب أو البنّاء الغوبلن).
        </p>

        <div className="grid grid-cols-7 gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((num) => {
            const active = village.settings.builders === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => handleBuildersChange(num)}
                className={`min-h-[48px] rounded-xl font-mono text-base font-bold border transition-all tabular-nums ${
                  active
                    ? 'bg-gradient-to-l from-[#38BDF8] to-[#6366F1] border-[#7DD3FC]/60 text-white shadow-sm shadow-[#38BDF8]/25'
                    : 'bg-[#080C15] border-[#24324E] text-[#F8FAFC] hover:border-[#38BDF8]/50'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gold Pass Boost */}
      <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 shadow-lg shadow-black/20">
        <div className="flex items-center gap-2.5 mb-1">
          <Crown className="w-5 h-5 text-[#FBBF24]" />
          <h2 className="text-lg font-bold text-[#F8FAFC]">خصم الجولد باس (التذكرة الذهبية)</h2>
        </div>
        <p className="text-xs text-[#94A3B8] mb-4">
          يُطبّق الخصم تلقائياً على الترقيات غير المبدوءة فقط، بينما تبقى العدّادات الجارية بوقتها الحقيقي.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {GOLD_PASS_OPTIONS.map((opt) => {
            const active = village.settings.goldPass === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleGoldPassChange(opt.value)}
                className={`min-h-[56px] rounded-xl border px-3 py-2 flex flex-col items-center justify-center transition-all ${
                  active
                    ? 'bg-[#FBBF24] border-[#FDE68A] text-[#0B0F1A] shadow-sm shadow-[#FBBF24]/20'
                    : 'bg-[#080C15] border-[#24324E] text-[#F8FAFC] hover:border-[#FBBF24]/50'
                }`}
              >
                <span className="text-base font-bold tabular-nums">{opt.label}</span>
                <span
                  className={`text-[11px] ${
                    active ? 'text-[#0B0F1A]/80 font-semibold' : 'text-[#94A3B8]'
                  }`}
                >
                  {opt.hint}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleApplyToAll}
          className="mt-4 w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/30 bg-[#18223A] text-sm font-semibold text-[#7DD3FC] hover:bg-[#38BDF8]/15 transition-colors"
        >
          {applyAllFeedback ? (
            <>
              <Check className="w-4 h-4 text-[#34D399]" />
              <span>تم تطبيق الإعدادات على القرى الخمس</span>
            </>
          ) : (
            <span>تطبيق عدد العمال والجولد باس على القرى الـ 5 كلها</span>
          )}
        </button>
      </div>

      {/* 10-Minute Upgrade Finish Notifications */}
      <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 shadow-lg shadow-black/20 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              {notificationPrefs.enabled ? (
                <Bell className="w-5 h-5 text-[#34D399]" />
              ) : (
                <BellOff className="w-5 h-5 text-[#94A3B8]" />
              )}
              <h2 className="text-lg font-bold text-[#F8FAFC]">
                إشعارات قبل انتهاء الترقية ({notificationPrefs.leadMinutes} دقائق)
              </h2>
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              يصلك تنبيه تلقائي قبل {notificationPrefs.leadMinutes} دقائق من انتهاء أي ترقية للبنّاء أو المختبر أو بيت الحيوانات في جميع قراك. على تطبيق الأندرويد يعمل التنبيه حتى لو كان التطبيق مغلقاً.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleNotifications(!notificationPrefs.enabled)}
            className={`min-h-[42px] px-4 rounded-xl border text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              notificationPrefs.enabled
                ? 'bg-[#34D399]/15 border-[#34D399]/45 text-[#34D399] hover:bg-[#34D399]/25'
                : 'bg-[#080C15] border-[#24324E] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#38BDF8]/40'
            }`}
          >
            {notificationPrefs.enabled ? 'مفعّلة' : 'متوقفة'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-[#24324E]/70">
          <div className="text-xs">
            {notificationPermission === 'granted' ? (
              <span className="text-[#34D399] font-semibold">
                إذن الإشعارات مفعّل على هذا الجهاز.
              </span>
            ) : notificationPermission === 'denied' ? (
              <span className="text-[#FBBF24]">
                تم حظر إشعارات النظام؛ فعّلها من إعدادات المتصفح أو التطبيق لتصلك بالخلفية.
              </span>
            ) : notificationPermission === 'unsupported' ? (
              <span className="text-[#94A3B8]">
                المتصفح لا يدعم إشعارات النظام؛ ستظهر التنبيهات داخل التطبيق مباشرة.
              </span>
            ) : (
              <span className="text-[#94A3B8]">
                اضغط «مفعّلة» أو «إشعار تجريبي» للسماح بوصول التنبيهات على جهازك.
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={testState === 'sending'}
            onClick={handleSendTest}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/35 bg-[#18223A] px-4 text-xs font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/15 transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>
              {testState === 'sending'
                ? 'جارٍ الإرسال...'
                : testState === 'sent'
                  ? 'تم إرسال الإشعار التجريبي'
                  : testState === 'denied'
                    ? 'تعذّر الإرسال (تحقق من الإذن)'
                    : 'إرسال إشعار تجريبي'}
            </span>
          </button>
        </div>
      </div>

      {/* Village Name & Data Actions */}
      <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 space-y-4 shadow-lg shadow-black/20">
        <h2 className="text-lg font-bold text-[#F8FAFC]">إدارة {village.name}</h2>

        <div className="flex items-stretch gap-2">
          <input
            type="text"
            value={nameInput}
            maxLength={24}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveName();
            }}
            placeholder="اسم القرية (مثال: الحساب الرئيسي)"
            className="flex-1 min-h-[46px] rounded-xl bg-[#080C15] border border-[#24324E] px-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
          />
          <button
            type="button"
            onClick={saveName}
            className="min-h-[46px] px-5 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-sm font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/25 transition-colors whitespace-nowrap"
          >
            حفظ الاسم
          </button>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onOpenImport}
            className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#38BDF8] to-[#6366F1] px-5 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity"
          >
            <Upload className="w-4 h-4" />
            <span>استيراد JSON جديد لهذه القرية</span>
          </button>

          {village.rawJson && (
            confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(false);
                    onClearVillage();
                  }}
                  className="min-h-[48px] px-4 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-500 transition-colors whitespace-nowrap"
                >
                  تأكيد المسح
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[48px] px-4 rounded-xl border border-[#24324E] text-[#94A3B8] text-sm font-semibold hover:text-[#F8FAFC]"
                >
                  إلغاء
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-sm font-semibold text-red-300 hover:bg-red-950/40 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                <span>مسح بيانات القرية</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Unmapped New TH19 JSON IDs Helper */}
      {unmappedItems.length > 0 && (
        <div className="rounded-3xl bg-[#131B2E] border border-[#38BDF8]/30 p-5 sm:p-6 space-y-3 shadow-lg shadow-black/20">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#7DD3FC]">
              معرّفات مبانٍ جديدة في ملف قريتك ({unmappedItems.length})
            </h2>
            <button
              type="button"
              onClick={handleCopyUnmapped}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/35 px-3 text-xs font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/25 transition-colors"
            >
              {copiedIds ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedIds ? 'تم النسخ' : 'نسخ المعرّفات'}</span>
            </button>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            تم احتساب عدّادات العمال الجارية لهذه المباني تلقائياً من JSON. لربط كل معرّف باسمه وصورته الرسمية، انسخ القائمة التالية:
          </p>
          <div
            dir="ltr"
            className="rounded-xl bg-[#080C15] border border-[#24324E] p-3 font-mono text-[11px] text-[#F8FAFC] space-y-1 max-h-40 overflow-y-auto tabular-nums"
          >
            {unmappedItems.map((u, idx) => (
              <div key={`${u.dataId}-${idx}`} className="flex items-center justify-between gap-2">
                <span>
                  #{u.dataId} ({u.group}) lvl {u.level} ×{u.count}
                </span>
                {u.timer > 0 && (
                  <span className="text-[#34D399]">{formatDurationAr(u.timer)}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Install PWA on Android & iPhone */}
      <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 space-y-3 shadow-lg shadow-black/20">
        <h2 className="text-lg font-bold text-[#F8FAFC]">التثبيت على الأندرويد والآيفون</h2>
        <p className="text-xs text-[#94A3B8] leading-relaxed">
          يعمل التطبيق كتطبيق مستقل بملء الشاشة مع حفظ القرى الخمس على جهازك وبدون الحاجة لإنترنت بعد التثبيت.
        </p>
        <PWAInstallButton onOpenWidget={onOpenWidget} />
      </div>

      {/* Legal Disclaimer & Privacy Policy (Required for Google Play & App Store) */}
      <div className="rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 space-y-3 text-xs text-[#94A3B8] leading-relaxed">
        <h2 className="text-sm font-bold text-[#7DD3FC]">سياسة الخصوصية وإخلاء المسؤولية القانوني</h2>
        <p>
          <span className="text-[#F8FAFC] font-semibold">الخصوصية والمجانية:</span> التطبيق مجاني
          بالكامل بدون إعلانات أو مشتريات داخل التطبيق أو تتبّع. جميع بيانات القرى الخمس (بما في
          ذلك ملفات JSON المستوردة وإعدادات العمال) تُحفظ محلياً على جهازك فقط ولا يتم إرسالها أو
          مشاركتها مع أي خادم خارجي.
        </p>
        <p>
          <span className="text-[#F8FAFC] font-semibold">إخلاء مسؤولية Supercell:</span> هذا
          المحتوى غير رسمي وغير معتمد من شركة Supercell، ولا تتحمل Supercell أي مسؤولية عنه.
          لمزيد من المعلومات راجع{' '}
          <a
            href="https://supercell.com/en/fan-content-policy/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#7DD3FC] underline underline-offset-2 hover:text-[#F8FAFC]"
          >
            سياسة المحتوى الجماهيري لـ Supercell
          </a>
          .
        </p>
        <p dir="ltr" className="text-[11px] text-[#64748B] text-left">
          This material is unofficial and is not endorsed by Supercell. For more information see
          Supercell&apos;s Fan Content Policy: www.supercell.com/fan-content-policy.
        </p>
      </div>
    </section>
  );
};
