import type { VillageSlot } from '../types/village';

const STORAGE_KEY = 'coc_royal_tracker_villages_v1';
const ACTIVE_SLOT_KEY = 'coc_royal_tracker_active_slot_v1';

export const MAX_VILLAGES = 5;

const DEFAULT_NAMES = ['القرية 1', 'القرية 2', 'القرية 3', 'القرية 4', 'القرية 5'];

export function getDefaultVillageName(id: number): string {
  return DEFAULT_NAMES[id] ?? `القرية ${id + 1}`;
}

export function isDefaultVillageName(name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return true;
  if (DEFAULT_NAMES.includes(trimmed)) return true;
  return /^ال?قري[ةه]\s*(?:رقم\s*)?[1-5]$/.test(trimmed);
}

export function createDefaultVillages(): VillageSlot[] {
  return Array.from({ length: MAX_VILLAGES }, (_, i) => ({
    id: i,
    name: DEFAULT_NAMES[i],
    settings: {
      builders: 6,
      goldPass: 0,
    },
    rawJson: null,
    importedAtMs: null,
  }));
}

export function loadVillages(): VillageSlot[] {
  if (typeof window === 'undefined') return createDefaultVillages();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultVillages();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return createDefaultVillages();

    const defaults = createDefaultVillages();
    return defaults.map((def, idx) => {
      const found = parsed[idx];
      if (!found || typeof found !== 'object') return def;
      return {
        id: idx,
        name: typeof found.name === 'string' && found.name.trim() ? found.name.trim() : def.name,
        settings: {
          builders:
            typeof found.settings?.builders === 'number' &&
            found.settings.builders >= 1 &&
            found.settings.builders <= 7
              ? Math.round(found.settings.builders)
              : 6,
          goldPass: [0, 10, 15, 20].includes(found.settings?.goldPass)
            ? found.settings.goldPass
            : 0,
        },
        rawJson: found.rawJson && typeof found.rawJson === 'object' ? found.rawJson : null,
        importedAtMs: typeof found.importedAtMs === 'number' ? found.importedAtMs : null,
      };
    });
  } catch {
    return createDefaultVillages();
  }
}

export function saveVillages(villages: VillageSlot[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(villages));
  } catch {
    // Handle storage quota silently
  }
}

export function loadActiveSlotIndex(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const val = Number(window.localStorage.getItem(ACTIVE_SLOT_KEY));
    if (Number.isInteger(val) && val >= 0 && val < MAX_VILLAGES) return val;
    return 0;
  } catch {
    return 0;
  }
}

export function saveActiveSlotIndex(idx: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_SLOT_KEY, String(idx));
  } catch {
    // Ignore storage errors
  }
}
