import React, { useState } from 'react';
import { Hammer, Crown, Upload, Trash2, Check } from 'lucide-react';
import type { GoldPassTier, VillageSettings, VillageSlot } from '../types/village';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsSheetProps {
  village: VillageSlot;
  onUpdateSettings: (settings: VillageSettings, applyAll: boolean) => void;
  onRename: (name: string) => void;
  onOpenImport: () => void;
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
  onUpdateSettings,
  onRename,
  onOpenImport,
  onClearVillage,
}) => {
  const [nameInput, setNameInput] = useState(village.name);
  const [applyAllFeedback, setApplyAllFeedback] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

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
      <div className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/20 p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <Hammer className="w-5 h-5 text-[#D4AF37]" />
          <h2 className="text-lg font-bold text-[#F5EFE0]">عدد العمال</h2>
        </div>
        <p className="text-xs text-[#B8A88A] mb-4">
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
                className={`min-h-[48px] rounded-xl font-mono text-base font-bold border transition-colors tabular-nums ${
                  active
                    ? 'bg-[#D4AF37] border-[#F0CE6E] text-[#090807]'
                    : 'bg-[#090807] border-[#D4AF37]/20 text-[#F5EFE0] hover:border-[#D4AF37]/50'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gold Pass Boost */}
      <div className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/20 p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <Crown className="w-5 h-5 text-[#D4AF37]" />
          <h2 className="text-lg font-bold text-[#F5EFE0]">خصم الجولد باس (التذكرة الذهبية)</h2>
        </div>
        <p className="text-xs text-[#B8A88A] mb-4">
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
                className={`min-h-[56px] rounded-xl border px-3 py-2 flex flex-col items-center justify-center transition-colors ${
                  active
                    ? 'bg-[#D4AF37] border-[#F0CE6E] text-[#090807]'
                    : 'bg-[#090807] border-[#D4AF37]/20 text-[#F5EFE0] hover:border-[#D4AF37]/50'
                }`}
              >
                <span className="text-base font-bold tabular-nums">{opt.label}</span>
                <span
                  className={`text-[11px] ${
                    active ? 'text-[#090807]/80 font-semibold' : 'text-[#B8A88A]'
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
          className="mt-4 w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#1B1713] text-sm font-semibold text-[#F0CE6E] hover:bg-[#D4AF37]/10 transition-colors"
        >
          {applyAllFeedback ? (
            <>
              <Check className="w-4 h-4" />
              <span>تم تطبيق الإعدادات على القرى الخمس</span>
            </>
          ) : (
            <span>تطبيق عدد العمال والجولد باس على القرى الـ 5 كلها</span>
          )}
        </button>
      </div>

      {/* Village Name & Data Actions */}
      <div className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/20 p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#F5EFE0]">إدارة {village.name}</h2>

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
            className="flex-1 min-h-[46px] rounded-xl bg-[#090807] border border-[#D4AF37]/20 px-4 text-sm text-[#F5EFE0] focus:outline-none focus:border-[#D4AF37]"
          />
          <button
            type="button"
            onClick={saveName}
            className="min-h-[46px] px-5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-sm font-bold text-[#F0CE6E] hover:bg-[#D4AF37]/25 transition-colors whitespace-nowrap"
          >
            حفظ الاسم
          </button>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onOpenImport}
            className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#090807] hover:bg-[#F0CE6E] transition-colors"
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
                  className="min-h-[48px] px-4 rounded-xl border border-[#D4AF37]/25 text-[#B8A88A] text-sm font-semibold hover:text-[#F5EFE0]"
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

      {/* Install PWA on Android & iPhone */}
      <div className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/20 p-5 sm:p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#F5EFE0]">التثبيت على الأندرويد والآيفون</h2>
        <p className="text-xs text-[#B8A88A] leading-relaxed">
          يعمل التطبيق كتطبيق مستقل بملء الشاشة مع حفظ القرى الخمس على جهازك وبدون الحاجة لإنترنت بعد التثبيت.
        </p>
        <PWAInstallButton />
      </div>

      {/* Legal Disclaimer & Privacy Policy (Required for Google Play & App Store) */}
      <div className="rounded-3xl bg-[#14110E] border border-[#D4AF37]/15 p-5 sm:p-6 space-y-3 text-xs text-[#B8A88A] leading-relaxed">
        <h2 className="text-sm font-bold text-[#F0CE6E]">سياسة الخصوصية وإخلاء المسؤولية القانوني</h2>
        <p>
          <span className="text-[#F5EFE0] font-semibold">الخصوصية والمجانية:</span> التطبيق مجاني
          بالكامل بدون إعلانات أو مشتريات داخل التطبيق أو تتبّع. جميع بيانات القرى الخمس (بما في
          ذلك ملفات JSON المستوردة وإعدادات العمال) تُحفظ محلياً على جهازك فقط ولا يتم إرسالها أو
          مشاركتها مع أي خادم خارجي.
        </p>
        <p>
          <span className="text-[#F5EFE0] font-semibold">إخلاء مسؤولية Supercell:</span> هذا
          المحتوى غير رسمي وغير معتمد من شركة Supercell، ولا تتحمل Supercell أي مسؤولية عنه.
          لمزيد من المعلومات راجع{' '}
          <a
            href="https://supercell.com/en/fan-content-policy/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F0CE6E] underline underline-offset-2 hover:text-[#F5EFE0]"
          >
            سياسة المحتوى الجماهيري لـ Supercell
          </a>
          .
        </p>
        <p dir="ltr" className="text-[11px] text-[#7A6E58] text-left">
          This material is unofficial and is not endorsed by Supercell. For more information see
          Supercell&apos;s Fan Content Policy: www.supercell.com/fan-content-policy.
        </p>
      </div>
    </section>
  );
};
