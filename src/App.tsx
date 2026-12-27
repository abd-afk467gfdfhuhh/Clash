import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Hammer,
  Castle,
  FlaskConical,
  Settings,
  Upload,
  WifiOff,
  Minimize2,
} from 'lucide-react';
import {
  calculateVillage,
  COC_DB,
  formatDurationAr,
  formatShortTimeAr,
} from './lib/cocEngine';
import {
  loadActiveSlotIndex,
  loadVillages,
  saveActiveSlotIndex,
  saveVillages,
} from './lib/storage';
import { syncNativeWidgetSnapshot } from './lib/nativeWidgetBridge';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type { RawCoCExport, VillageSettings, VillageSlot } from './types/village';
import { BuildingArt, ROYAL_ART } from './components/BuildingArt';
import { VillageSelectorBar } from './components/VillageSelectorBar';
import { ImportScreen } from './components/ImportScreen';
import { MaxTimeCards } from './components/MaxTimeCards';
import { BuilderTimersPanel } from './components/BuilderTimersPanel';
import { EntityListPanel } from './components/EntityListPanel';
import { SettingsSheet } from './components/SettingsSheet';
import { MiniWidgetView } from './components/MiniWidgetView';

type TabKey = 'dashboard' | 'timers' | 'buildings' | 'lab' | 'settings';

const NAV_ITEMS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'dashboard', label: 'اللوحة', icon: LayoutDashboard },
  { key: 'timers', label: 'العمال', icon: Hammer },
  { key: 'buildings', label: 'المباني', icon: Castle },
  { key: 'lab', label: 'المختبر', icon: FlaskConical },
  { key: 'settings', label: 'الإعدادات', icon: Settings },
];

export default function App() {
  const [villages, setVillages] = useState<VillageSlot[]>(() => loadVillages());
  const [activeIndex, setActiveIndex] = useState<number>(() => loadActiveSlotIndex());
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [forceImportView, setForceImportView] = useState(false);
  const [widgetMode, setWidgetMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('view') === 'widget';
  });
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const isOnline = useOnlineStatus();

  // Persist villages & active slot + sync native Home Screen widget snapshot
  useEffect(() => {
    saveVillages(villages);
    syncNativeWidgetSnapshot(villages);
  }, [villages]);

  useEffect(() => {
    saveActiveSlotIndex(activeIndex);
  }, [activeIndex]);

  // Live 1-second timer tick for exact countdowns
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeVillage = villages[activeIndex] ?? villages[0];

  const calc = useMemo(() => {
    if (!activeVillage.rawJson) return null;
    // Note: pass importedAtMs for stable anchor; recalc when rawJson/settings/minute bucket changes,
    // while live countdown timers read `nowMs` directly every second in BuilderTimersPanel!
    return calculateVillage(
      activeVillage.rawJson,
      activeVillage.settings,
      activeVillage.importedAtMs ?? nowMs,
      Math.floor(nowMs / 10000) * 10000
    );
  }, [
    activeVillage.rawJson,
    activeVillage.settings,
    activeVillage.importedAtMs,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    Math.floor(nowMs / 10000),
  ]);

  const handleSelectVillage = (index: number) => {
    setActiveIndex(index);
    setForceImportView(false);
    setActiveTab('dashboard');
  };

  const handleRenameVillage = (index: number, newName: string) => {
    setVillages((prev) =>
      prev.map((v) => (v.id === index ? { ...v, name: newName } : v))
    );
  };

  const handleImportSuccess = (data: RawCoCExport) => {
    const importedAt = Date.now();
    setVillages((prev) =>
      prev.map((v) =>
        v.id === activeIndex ? { ...v, rawJson: data, importedAtMs: importedAt } : v
      )
    );
    // Immediately hide paste/import screen and open the village dashboard directly!
    setForceImportView(false);
    setActiveTab('dashboard');
    setNowMs(importedAt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateSettings = (settings: VillageSettings, applyAll: boolean) => {
    setVillages((prev) =>
      prev.map((v) =>
        applyAll || v.id === activeIndex ? { ...v, settings } : v
      )
    );
  };

  const handleClearVillage = () => {
    setVillages((prev) =>
      prev.map((v) =>
        v.id === activeIndex ? { ...v, rawJson: null, importedAtMs: null } : v
      )
    );
    setForceImportView(false);
    setActiveTab('dashboard');
  };

  const openWidgetMode = () => {
    setWidgetMode(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('view', 'widget');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history restrictions
    }
  };

  const closeWidgetMode = () => {
    setWidgetMode(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('view');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history restrictions
    }
  };

  if (widgetMode) {
    return (
      <MiniWidgetView
        villages={villages}
        activeIndex={activeIndex}
        nowMs={nowMs}
        onSelectVillage={(idx) => setActiveIndex(idx)}
        onExitWidget={closeWidgetMode}
      />
    );
  }

  const showImportScreen = !activeVillage.rawJson || forceImportView;

  return (
    <div dir="rtl" className="min-h-dvh bg-[#0B0F1A] text-[#F8FAFC] flex flex-col">
      {/* Top Bar — Supporter Strip + Clean 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-[#24324E]/80 bg-[#0B0F1A]/85 backdrop-blur-xl pt-safe">
        <div className="border-b border-[#24324E]/60 bg-gradient-to-l from-[#18223A]/90 via-[#131B2E]/95 to-[#1E1B4B]/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#94A3B8]">
            <span>الداعم الرئيسي للمشروع</span>
            <span dir="ltr" className="font-mono font-bold text-[#FBBF24] tracking-wide">
              @special_coc
            </span>
          </div>
        </div>
        <div className="max-w-7xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setForceImportView(false);
              setActiveTab('dashboard');
            }}
            className="text-lg font-extrabold tracking-tight bg-gradient-to-l from-[#7DD3FC] via-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent whitespace-nowrap shrink-0"
          >
            ملوك كلاش
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            {NAV_ITEMS.map((item) => {
              const active = !showImportScreen && activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setForceImportView(false);
                    setActiveTab(item.key);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#38BDF8] text-[#7DD3FC]'
                      : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setForceImportView(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#38BDF8] to-[#6366F1] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm shadow-[#38BDF8]/20 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{activeVillage.rawJson ? 'تحديث JSON' : 'استيراد JSON'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 5-Village Selector Bar */}
      <div className="border-b border-[#24324E]/60 bg-[#0F1524]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">
          <VillageSelectorBar
            villages={villages}
            activeIndex={activeIndex}
            onSelect={handleSelectVillage}
            onRename={handleRenameVillage}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">
        {showImportScreen ? (
          <ImportScreen
            village={activeVillage}
            onImportSuccess={handleImportSuccess}
            canCancel={Boolean(activeVillage.rawJson)}
            onCancel={() => setForceImportView(false)}
          />
        ) : activeTab === 'settings' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <SettingsSheet
              key={activeVillage.id}
              village={activeVillage}
              unmappedItems={calc?.unmappedItems}
              onUpdateSettings={handleUpdateSettings}
              onRename={(name) => handleRenameVillage(activeIndex, name)}
              onOpenImport={() => setForceImportView(true)}
              onClearVillage={handleClearVillage}
            />
          </div>
        ) : calc ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
            {activeTab === 'dashboard' && (
              <>
                {/* Village Identity Hero Banner */}
                <section className="relative overflow-hidden rounded-3xl border border-[#24324E] bg-[#131B2E] shadow-xl shadow-black/25">
                  <img
                    src={ROYAL_ART.banner}
                    alt="خلفية القرية الملكية"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-[#0B0F1A]/95 via-[#0F1524]/85 to-[#1E1B4B]/55" />

                  <div className="relative p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                    <div className="flex items-center gap-4 min-w-0">
                      <BuildingArt
                        src={calc.townHallImage}
                        alt={`تاون هول ${calc.townHallLevel}`}
                        category="town-hall"
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#080C15]/90 border border-[#38BDF8]/35 flex items-center justify-center overflow-hidden shrink-0 shadow-lg shadow-[#38BDF8]/10"
                        imgClassName="w-full h-full object-cover"
                      />

                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#7DD3FC] tabular-nums">
                          تاون هول {calc.townHallLevel}
                          {calc.townHallWeaponLevel !== null && calc.townHallWeaponMax !== null && (
                            <>
                              <span className="mx-1.5 text-[#38BDF8]/40">·</span>
                              سلاح {calc.townHallWeaponLevel}/{calc.townHallWeaponMax}
                            </>
                          )}
                          <span className="mx-1.5 text-[#38BDF8]/40">·</span>
                          <span dir="ltr" className="font-mono inline-block text-[#FBBF24]">
                            {calc.tag}
                          </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] truncate mt-0.5">
                          {activeVillage.name}
                        </h1>
                        <div className="mt-1.5 text-xs text-[#94A3B8] tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{calc.settings.builders} عمال</span>
                          <span aria-hidden="true" className="text-[#475569]">·</span>
                          <span>
                            {calc.settings.goldPass > 0
                              ? `جولد باس ${calc.settings.goldPass}%`
                              : 'بدون جولد باس'}
                          </span>
                          <span aria-hidden="true" className="text-[#475569]">·</span>
                          <span>تصدير: {formatShortTimeAr(calc.exportTimestampMs)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={openWidgetMode}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#38BDF8]/30 bg-[#0F1524]/80 px-4 py-2 text-xs font-bold text-[#7DD3FC] hover:bg-[#38BDF8]/15 transition-colors whitespace-nowrap shrink-0 backdrop-blur-sm"
                      >
                        <Minimize2 className="w-4 h-4" />
                        <span>وضع الويدجت المصغّر</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('settings')}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#24324E] bg-[#131B2E]/85 px-4 py-2 text-xs font-bold text-[#F8FAFC] hover:border-[#38BDF8]/40 hover:bg-[#18223A] transition-colors whitespace-nowrap shrink-0 backdrop-blur-sm"
                      >
                        <Settings className="w-4 h-4 text-[#38BDF8]" />
                        <span>الإعدادات</span>
                      </button>
                    </div>
                  </div>
                </section>

                {/* Dual Max Time Cards: WITHOUT Lab & WITH Lab */}
                <MaxTimeCards calc={calc} />

                {/* Live Builder Timers + Category Summary side-by-side on desktop */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-7">
                    <BuilderTimersPanel
                      calc={calc}
                      nowMs={nowMs}
                      limit={6}
                      onShowAll={() => setActiveTab('timers')}
                    />
                  </div>

                  {/* Category Progress Breakdown */}
                  <section
                    aria-label="ملخص التصنيفات"
                    className="lg:col-span-5 rounded-3xl bg-[#131B2E] border border-[#24324E] p-5 sm:p-6 shadow-lg shadow-black/20"
                  >
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#24324E]">
                      <div>
                        <h2 className="text-lg font-bold text-[#F8FAFC]">التقدم حسب الفئة</h2>
                        <p className="text-xs text-[#94A3B8] mt-0.5">
                          أوقات خام قبل قسمة العمال (بدون الجدران والسوبر تشارج)
                        </p>
                      </div>
                      <img
                        src={ROYAL_ART.hero}
                        alt="شعار الأبطال"
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl bg-[#080C15] border border-[#24324E] object-cover shrink-0"
                      />
                    </div>

                    <div className="mt-2 divide-y divide-[#24324E]/70">
                      {calc.categories.map((cat) => (
                        <button
                          key={cat.category}
                          type="button"
                          onClick={() =>
                            setActiveTab(
                              cat.track === 'builder' ? 'buildings' : 'lab'
                            )
                          }
                          className="w-full py-3 text-right hover:bg-[#18223A]/60 rounded-lg px-1.5 -mx-1.5 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                            <span className="font-bold text-[#F8FAFC]">
                              {cat.labelAr}
                              <span className="mr-1.5 font-normal text-[#94A3B8] tabular-nums">
                                ({cat.itemCount})
                              </span>
                            </span>
                            <span
                              className={`font-semibold tabular-nums whitespace-nowrap ${
                                cat.remainingSecondsDiscounted > 0
                                  ? 'text-[#7DD3FC]'
                                  : cat.category === 'town-hall' &&
                                      calc.townHallLevel < COC_DB.maxTownHall
                                    ? 'text-[#FBBF24]'
                                    : 'text-[#34D399]'
                              }`}
                            >
                              {cat.remainingSecondsDiscounted > 0
                                ? formatDurationAr(cat.remainingSecondsDiscounted)
                                : cat.category === 'town-hall' &&
                                    calc.townHallLevel < COC_DB.maxTownHall
                                  ? `متاح TH${calc.townHallLevel + 1}`
                                  : 'ماكس'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#080C15] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-l from-[#34D399] via-[#38BDF8] to-[#6366F1]"
                              style={{
                                width: `${Math.max(
                                  2,
                                  cat.category === 'town-hall' &&
                                    calc.townHallWeaponMax === null &&
                                    calc.townHallLevel < COC_DB.maxTownHall
                                    ? (calc.townHallLevel / COC_DB.maxTownHall) * 100
                                    : cat.progressPercent
                                )}%`,
                              }}
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </>
            )}

            {activeTab === 'timers' && (
              <BuilderTimersPanel calc={calc} nowMs={nowMs} />
            )}

            {activeTab === 'buildings' && (
              <EntityListPanel calc={calc} mode="buildings" />
            )}

            {activeTab === 'lab' && (
              <EntityListPanel calc={calc} mode="lab" />
            )}
          </div>
        ) : null}
      </main>

      {/* Offline Notification */}
      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#18223A] border border-[#38BDF8]/40 px-3.5 py-2 text-xs font-semibold text-[#7DD3FC] shadow-lg">
          <WifiOff className="w-4 h-4" />
          <span>وضع عدم الاتصال — يتم استخدام بياناتك المحفوظة</span>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (Thumb zone, ≤ 64px height) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F1524]/92 backdrop-blur-xl border-t border-[#24324E] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !showImportScreen && activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setForceImportView(false);
                  setActiveTab(item.key);
                }}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
                }`}
              >
                {active && (
                  <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-gradient-to-l from-[#38BDF8] to-[#6366F1]" />
                )}
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
