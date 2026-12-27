import React, { useRef, useState } from 'react';
import { ClipboardPaste, Upload, ArrowRight, ShieldAlert, Tag } from 'lucide-react';
import { parseCoCExportJson } from '../lib/cocEngine';
import { isTagLikeName } from '../lib/playerLookup';
import { isDefaultVillageName } from '../lib/storage';
import type { RawCoCExport, VillageSlot } from '../types/village';
import { ROYAL_ART } from './BuildingArt';

interface ImportScreenProps {
  village: VillageSlot;
  onImportSuccess: (data: RawCoCExport, suggestedName?: string) => void;
  onCancel?: () => void;
  canCancel?: boolean;
}

function extractJsonVillageName(data: RawCoCExport): string | undefined {
  const candidates = [data.name, data.playerName, data.villageName];
  for (const val of candidates) {
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed.length > 0) return trimmed.slice(0, 24);
    }
  }
  return undefined;
}

export const ImportScreen: React.FC<ImportScreenProps> = ({
  village,
  onImportSuccess,
  onCancel,
  canCancel = false,
}) => {
  const [villageNameDraft, setVillageNameDraft] = useState(
    isDefaultVillageName(village.name) || isTagLikeName(village.name, village.rawJson?.tag)
      ? ''
      : village.name
  );
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const attemptImport = (raw: string, silentIfInvalid = false) => {
    const res = parseCoCExportJson(raw);
    if (res.ok) {
      const typedName = villageNameDraft.trim().slice(0, 24);
      const suggestedName = typedName || extractJsonVillageName(res.data);
      setError(null);
      setText('');
      onImportSuccess(res.data, suggestedName);
      return true;
    }
    if (!silentIfInvalid) {
      setError(res.error);
    }
    return false;
  };

  const handleTextChange = (value: string) => {
    setText(value);
    if (error) setError(null);
    // Auto-import immediately as soon as a complete valid CoC JSON is pasted!
    const trimmed = value.trim();
    if (trimmed.length > 50 && trimmed.startsWith('{') && trimmed.endsWith('}')) {
      attemptImport(trimmed, true);
    }
  };

  const handlePasteEvent = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted && pasted.trim().startsWith('{')) {
      // Allow immediate validation & instant transition to dashboard
      const ok = attemptImport(pasted, true);
      if (ok) {
        e.preventDefault();
      }
    }
  };

  const handleClipboardButton = async () => {
    setError(null);
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip || !clip.trim()) {
        setError('الحافظة فارغة. انسخ بيانات القرية من إعدادات اللعبة أولاً.');
        return;
      }
      setText(clip);
      attemptImport(clip, false);
    } catch {
      setError('تعذّرت قراءة الحافظة تلقائياً. الصق النص داخل المربع بالأسفل مباشرة.');
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const content = await file.text();
      setText(content);
      attemptImport(content, false);
    } catch {
      setError('تعذّر قراءة الملف المحدد.');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Modern Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-[#24324E] bg-[#131B2E] mb-6 shadow-xl shadow-black/25">
        <img
          src={ROYAL_ART.banner}
          alt="قلعة ملكية ليلية بإضاءة عصرية"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F1A] via-[#0F1524]/80 to-[#1E1B4B]/45" />

        <div className="relative p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
          <div className="max-w-xl">
            <div className="text-xs font-semibold text-[#7DD3FC] mb-2">
              {village.name}
              <span className="mx-2 text-[#38BDF8]/50">·</span>
              استيراد فوري من اللعبة
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#F8FAFC] leading-tight [text-wrap:balance]">
              استورد بيانات قريتك وافتح اللوحة مباشرة
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#94A3B8] leading-relaxed">
              بمجرد لصق JSON الرسمي من Clash of Clans أو رفع الملف، تختفي هذه الشاشة تلقائياً
              ويظهر اسم القرية (أو وسمها) مع عدّادات العمال وتنبيهات قبل الانتهاء بـ 10 دقائق.
            </p>
          </div>

          <div className="hidden sm:flex items-center justify-center w-24 h-24 rounded-2xl border border-[#38BDF8]/30 bg-[#080C15]/85 overflow-hidden shrink-0">
            <img
              src={ROYAL_ART.townHall}
              alt="قاعة المدينة"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Cancel button when updating existing village */}
      {canCancel && onCancel && (
        <div className="mb-4">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#7DD3FC] hover:text-[#F8FAFC] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى لوحة {village.name}</span>
          </button>
        </div>
      )}

      {/* Import Surface */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`rounded-3xl bg-[#131B2E] border p-5 sm:p-8 transition-colors shadow-lg shadow-black/20 ${
          isDragging ? 'border-[#38BDF8] bg-[#18223A]' : 'border-[#24324E]'
        }`}
      >
        {/* Optional Village Name Field */}
        <div className="mb-5">
          <label
            htmlFor="coc-village-name-input"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#F8FAFC] mb-2"
          >
            <Tag className="w-4 h-4 text-[#FBBF24]" />
            <span>اسم القرية (اختياري)</span>
          </label>
          <input
            id="coc-village-name-input"
            type="text"
            maxLength={24}
            value={villageNameDraft}
            onChange={(e) => setVillageNameDraft(e.target.value)}
            placeholder="مثال: الحساب الرئيسي (إن تركته فارغاً يُجلب اسم القرية تلقائياً من اللعبة)"
            className="w-full min-h-[46px] rounded-xl bg-[#080C15] border border-[#24324E] px-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-5">
          <button
            type="button"
            onClick={handleClipboardButton}
            className="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#38BDF8] to-[#6366F1] px-5 py-3 text-sm font-bold text-white shadow-sm shadow-[#38BDF8]/25 transition-opacity hover:opacity-90"
          >
            <ClipboardPaste className="w-4 h-4" />
            <span>لصق تلقائي من الحافظة</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[48px] sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/35 bg-[#18223A] px-5 py-3 text-sm font-semibold text-[#7DD3FC] transition-colors hover:bg-[#38BDF8]/15 whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>رفع ملف JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json,text/plain"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        <label htmlFor="coc-json-input" className="block text-sm font-semibold text-[#F8FAFC] mb-2">
          أو الصق نص JSON هنا مباشرة
        </label>
        <textarea
          id="coc-json-input"
          dir="ltr"
          rows={6}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onPaste={handlePasteEvent}
          placeholder='{"tag":"#...","timestamp":...,"buildings":[...],"heroes":[...],"units":[...]}'
          className="w-full rounded-2xl bg-[#080C15] border border-[#24324E] p-4 font-mono text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8] resize-y"
        />

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl bg-red-950/40 border border-red-500/30 p-3.5 text-sm text-red-200"
          >
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="text-xs text-[#94A3B8]">
            تُستثنى الجدران والسوبر تشارج تلقائياً من جميع الحسابات.
          </div>

          <button
            type="button"
            disabled={!text.trim()}
            onClick={() => attemptImport(text, false)}
            className="min-h-[46px] inline-flex items-center justify-center rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-6 py-2.5 text-sm font-bold text-[#7DD3FC] transition-colors hover:bg-[#38BDF8]/25 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            استيراد وعرض اللوحة
          </button>
        </div>
      </div>

      {/* Concise In-Game Export Instructions */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
        <div className="rounded-2xl bg-[#131B2E] border border-[#24324E] p-4">
          <div className="text-xs font-mono text-[#38BDF8] mb-1 tabular-nums">01</div>
          <div className="font-bold text-[#F8FAFC] mb-1">افتح إعدادات اللعبة</div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            داخل Clash of Clans اضغط زر الإعدادات ثم اختر «مزيد من الإعدادات».
          </p>
        </div>
        <div className="rounded-2xl bg-[#131B2E] border border-[#24324E] p-4">
          <div className="text-xs font-mono text-[#38BDF8] mb-1 tabular-nums">02</div>
          <div className="font-bold text-[#F8FAFC] mb-1">انسخ تصدير البيانات</div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            انزل إلى قسم «تصدير البيانات» (Data Export) واضغط «نسخ» (Copy).
          </p>
        </div>
        <div className="rounded-2xl bg-[#131B2E] border border-[#24324E] p-4">
          <div className="text-xs font-mono text-[#38BDF8] mb-1 tabular-nums">03</div>
          <div className="font-bold text-[#F8FAFC] mb-1">الصق وابدأ فوراً</div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            اضغط «لصق تلقائي من الحافظة» وستُحفظ بياناتك على جهازك وتفتح اللوحة فوراً.
          </p>
        </div>
      </div>
    </div>
  );
};
