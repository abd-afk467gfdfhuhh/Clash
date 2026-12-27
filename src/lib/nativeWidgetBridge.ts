import type { VillageSlot } from '../types/village';
import { calculateVillage } from './cocEngine';

export interface NativeWidgetUpgrade {
  villageName: string;
  thLevel: number;
  nameAr: string;
  fromLevel: number;
  toLevel: number;
  track: 'builder' | 'lab' | 'pet';
  endTimeMs: number;
  isSupercharge: boolean;
}

export interface NativeWidgetPayload {
  updatedAtMs: number;
  totalActiveCount: number;
  upgrades: NativeWidgetUpgrade[];
}

const PAYLOAD_KEY = 'coc_native_widget_payload_v1';

interface CapacitorWindow extends Window {
  Capacitor?: {
    Plugins?: {
      WidgetBridge?: {
        saveSnapshot?: (options: { json: string }) => Promise<void>;
        requestPinWidget?: () => Promise<{ supported?: boolean; requested?: boolean }>;
      };
    };
  };
}

export function isNativeWidgetBridgeAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as CapacitorWindow).Capacitor?.Plugins?.WidgetBridge?.requestPinWidget);
}

export async function requestPinNativeWidget(): Promise<'requested' | 'unsupported'> {
  if (typeof window === 'undefined') return 'unsupported';
  const plugin = (window as CapacitorWindow).Capacitor?.Plugins?.WidgetBridge;
  if (!plugin?.requestPinWidget) return 'unsupported';
  try {
    const res = await plugin.requestPinWidget();
    return res?.requested ? 'requested' : 'unsupported';
  } catch {
    return 'unsupported';
  }
}

/**
 * Builds and syncs a compact snapshot of all active upgrades across the 5 villages
 * so native Android AppWidget (SharedPreferences) and iOS WidgetKit (App Group UserDefaults)
 * can render live Home Screen widgets when packaged via Capacitor.
 */
export function syncNativeWidgetSnapshot(villages: VillageSlot[], nowMs: number = Date.now()): void {
  if (typeof window === 'undefined') return;

  const upgrades: NativeWidgetUpgrade[] = [];
  for (const village of villages) {
    if (!village.rawJson) continue;
    const calc = calculateVillage(
      village.rawJson,
      village.settings,
      village.importedAtMs ?? nowMs,
      nowMs
    );
    for (const timer of calc.activeTimers) {
      if (timer.endTimeMs <= nowMs) continue;
      upgrades.push({
        villageName: village.name,
        thLevel: calc.townHallLevel,
        nameAr: timer.nameAr,
        fromLevel: timer.fromLevel,
        toLevel: timer.toLevel,
        track: timer.track,
        endTimeMs: timer.endTimeMs,
        isSupercharge: timer.isSupercharge,
      });
    }
  }

  upgrades.sort((a, b) => a.endTimeMs - b.endTimeMs);

  const payload: NativeWidgetPayload = {
    updatedAtMs: nowMs,
    totalActiveCount: upgrades.length,
    upgrades: upgrades.slice(0, 12),
  };

  const json = JSON.stringify(payload);
  try {
    window.localStorage.setItem(PAYLOAD_KEY, json);
  } catch {
    // Ignore storage quota issues
  }

  const capWin = window as CapacitorWindow;
  if (capWin.Capacitor?.Plugins?.WidgetBridge?.saveSnapshot) {
    capWin.Capacitor.Plugins.WidgetBridge.saveSnapshot({ json }).catch(() => {
      // Native plugin optional when running in web preview
    });
  }
}
