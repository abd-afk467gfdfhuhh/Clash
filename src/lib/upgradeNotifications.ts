import type { VillageSlot } from '../types/village';
import { calculateVillage } from './cocEngine';

const NOTIF_SETTINGS_KEY = 'coc_upgrade_notifications_settings_v1';
const NOTIF_SENT_KEYS = 'coc_upgrade_notifications_sent_v1';
const NOTIF_CHANNEL_ID = 'molook-clash-upgrades';

export const DEFAULT_LEAD_MINUTES = 10;

export interface NotificationPrefs {
  enabled: boolean;
  leadMinutes: number;
}

export interface TriggeredUpgradeAlert {
  alertKey: string;
  title: string;
  body: string;
  villageName: string;
  timerNameAr: string;
  remainingMinutes: number;
}

interface CapacitorLocalNotification {
  id: number;
  title: string;
  body: string;
  channelId?: string;
  schedule: {
    at: Date;
    allowWhileIdle?: boolean;
  };
}

interface CapacitorNotificationsPlugin {
  checkPermissions?: () => Promise<{ display?: string }>;
  requestPermissions?: () => Promise<{ display?: string }>;
  createChannel?: (channel: {
    id: string;
    name: string;
    description?: string;
    importance?: number;
    visibility?: number;
  }) => Promise<void>;
  getPending?: () => Promise<{ notifications?: Array<{ id: number }> }>;
  cancel?: (options: { notifications: Array<{ id: number }> }) => Promise<void>;
  schedule?: (options: { notifications: CapacitorLocalNotification[] }) => Promise<void>;
}

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      LocalNotifications?: CapacitorNotificationsPlugin;
    };
  };
}

function getNativePlugin(): CapacitorNotificationsPlugin | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as CapacitorWindow).Capacitor;
  if (!cap?.Plugins?.LocalNotifications) return null;
  return cap.Plugins.LocalNotifications;
}

export function isNativeNotificationsAvailable(): boolean {
  return Boolean(getNativePlugin()?.schedule);
}

export function isWebNotificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function loadNotificationPrefs(): NotificationPrefs {
  if (typeof window === 'undefined') {
    return { enabled: true, leadMinutes: DEFAULT_LEAD_MINUTES };
  }
  try {
    const raw = window.localStorage.getItem(NOTIF_SETTINGS_KEY);
    if (!raw) return { enabled: true, leadMinutes: DEFAULT_LEAD_MINUTES };
    const parsed = JSON.parse(raw);
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      leadMinutes:
        typeof parsed.leadMinutes === 'number' && parsed.leadMinutes >= 1 && parsed.leadMinutes <= 60
          ? Math.round(parsed.leadMinutes)
          : DEFAULT_LEAD_MINUTES,
    };
  } catch {
    return { enabled: true, leadMinutes: DEFAULT_LEAD_MINUTES };
  }
}

export function saveNotificationPrefs(prefs: NotificationPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTIF_SETTINGS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function loadSentKeys(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(NOTIF_SENT_KEYS);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((k) => typeof k === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveSentKeys(keys: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    const recent = Array.from(keys).slice(-200);
    window.localStorage.setItem(NOTIF_SENT_KEYS, JSON.stringify(recent));
  } catch {
    // Ignore storage quota errors
  }
}

function stableNotificationId(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2147483000 + 1;
}

export async function getNotificationPermissionState(): Promise<'granted' | 'denied' | 'default' | 'unsupported'> {
  const native = getNativePlugin();
  if (native?.checkPermissions) {
    try {
      const status = await native.checkPermissions();
      if (status.display === 'granted') return 'granted';
      if (status.display === 'denied') return 'denied';
      return 'default';
    } catch {
      return 'default';
    }
  }
  if (!isWebNotificationsSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestUpgradeNotificationPermission(): Promise<'granted' | 'denied' | 'default' | 'unsupported'> {
  const native = getNativePlugin();
  if (native?.requestPermissions) {
    try {
      if (native.createChannel) {
        await native.createChannel({
          id: NOTIF_CHANNEL_ID,
          name: 'تنبيهات انتهاء الترقيات',
          description: 'إشعار قبل 10 دقائق من انتهاء ترقيات القرية والمختبر',
          importance: 4,
          visibility: 1,
        });
      }
      const res = await native.requestPermissions();
      if (res.display === 'granted') return 'granted';
      if (res.display === 'denied') return 'denied';
      return 'default';
    } catch {
      return 'default';
    }
  }
  if (!isWebNotificationsSupported()) return 'unsupported';
  try {
    const res = await Notification.requestPermission();
    return res;
  } catch {
    return Notification.permission;
  }
}

async function dispatchSystemNotification(title: string, body: string, tag: string): Promise<boolean> {
  if (!isWebNotificationsSupported() || Notification.permission !== 'granted') return false;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg?.showNotification) {
        await reg.showNotification(title, {
          body,
          tag,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          dir: 'rtl',
          lang: 'ar',
        });
        return true;
      }
    }
  } catch {
    // Fallback to direct Notification API
  }
  try {
    new Notification(title, {
      body,
      tag,
      icon: '/pwa-192x192.png',
      dir: 'rtl',
      lang: 'ar',
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Schedules real background local notifications on Android APK (Capacitor)
 * so users receive an alert 10 minutes before each upgrade finishes even when the app is closed.
 */
export async function syncNativeUpgradeNotifications(
  villages: VillageSlot[],
  prefs: NotificationPrefs,
  nowMs: number = Date.now()
): Promise<void> {
  const native = getNativePlugin();
  if (!native?.schedule) return;

  try {
    if (native.getPending && native.cancel) {
      const pending = await native.getPending();
      if (pending.notifications && pending.notifications.length > 0) {
        await native.cancel({
          notifications: pending.notifications.map((n) => ({ id: n.id })),
        });
      }
    }

    if (!prefs.enabled) return;

    if (native.checkPermissions) {
      const status = await native.checkPermissions();
      if (status.display !== 'granted') return;
    }

    if (native.createChannel) {
      await native.createChannel({
        id: NOTIF_CHANNEL_ID,
        name: 'تنبيهات انتهاء الترقيات',
        description: `إشعار قبل ${prefs.leadMinutes} دقائق من انتهاء ترقيات القرية والمختبر`,
        importance: 4,
        visibility: 1,
      });
    }

    const leadMs = prefs.leadMinutes * 60 * 1000;
    const toSchedule: CapacitorLocalNotification[] = [];

    for (const village of villages) {
      if (!village.rawJson) continue;
      const calc = calculateVillage(
        village.rawJson,
        village.settings,
        village.importedAtMs ?? nowMs,
        nowMs
      );
      for (const timer of calc.activeTimers) {
        const fireAtMs = timer.endTimeMs - leadMs;
        // Only schedule future notifications
        if (fireAtMs <= nowMs + 2000) continue;
        const levelText = timer.isSupercharge
          ? `سوبر تشارج (مستوى ${timer.fromLevel})`
          : `مستوى ${timer.fromLevel} ← ${timer.toLevel}`;
        toSchedule.push({
          id: stableNotificationId(`v${village.id}:${timer.key}:${timer.endTimeMs}`),
          title: `باقي ${prefs.leadMinutes} دقائق — ${timer.nameAr}`,
          body: `${village.name}: تنتهي ترقية ${timer.nameAr} (${levelText}) خلال ${prefs.leadMinutes} دقائق.`,
          channelId: NOTIF_CHANNEL_ID,
          schedule: {
            at: new Date(fireAtMs),
            allowWhileIdle: true,
          },
        });
      }
    }

    if (toSchedule.length > 0) {
      await native.schedule({
        notifications: toSchedule.slice(0, 60),
      });
    }
  } catch {
    // Ignore native plugin errors on unsupported runtimes
  }
}

/**
 * Checks active timers across all 5 villages and triggers a single notification + in-app toast
 * whenever an upgrade enters the final 10-minute window.
 */
export function checkDueUpgradeAlerts(
  villages: VillageSlot[],
  prefs: NotificationPrefs,
  nowMs: number = Date.now()
): TriggeredUpgradeAlert[] {
  if (!prefs.enabled || typeof window === 'undefined') return [];

  const leadMs = prefs.leadMinutes * 60 * 1000;
  const sentKeys = loadSentKeys();
  const triggered: TriggeredUpgradeAlert[] = [];
  let changed = false;

  for (const village of villages) {
    if (!village.rawJson) continue;
    const calc = calculateVillage(
      village.rawJson,
      village.settings,
      village.importedAtMs ?? nowMs,
      nowMs
    );
    for (const timer of calc.activeTimers) {
      const remainingMs = timer.endTimeMs - nowMs;
      if (remainingMs <= 0 || remainingMs > leadMs) continue;

      const alertKey = `v${village.id}:${timer.key}:${timer.endTimeMs}:m${prefs.leadMinutes}`;
      if (sentKeys.has(alertKey)) continue;

      const remainingMinutes = Math.max(1, Math.ceil(remainingMs / 60000));
      const levelText = timer.isSupercharge
        ? `سوبر تشارج (مستوى ${timer.fromLevel})`
        : `مستوى ${timer.fromLevel} ← ${timer.toLevel}`;

      const title = `باقي ${remainingMinutes} ${remainingMinutes === 1 ? 'دقيقة' : 'دقائق'} — ${timer.nameAr}`;
      const body = `${village.name}: تنتهي ترقية ${timer.nameAr} (${levelText}) قريباً.`;

      sentKeys.add(alertKey);
      changed = true;
      triggered.push({
        alertKey,
        title,
        body,
        villageName: village.name,
        timerNameAr: timer.nameAr,
        remainingMinutes,
      });

      void dispatchSystemNotification(title, body, alertKey);
    }
  }

  if (changed) {
    saveSentKeys(sentKeys);
  }

  return triggered;
}

export async function sendTestUpgradeNotification(villageName: string): Promise<boolean> {
  const native = getNativePlugin();
  const title = 'تنبيه تجريبي — ملوك كلاش';
  const body = `${villageName}: ستصلك إشعارات مماثلة قبل 10 دقائق من انتهاء كل ترقية.`;

  if (native?.schedule) {
    try {
      const perm = await requestUpgradeNotificationPermission();
      if (perm !== 'granted') return false;
      await native.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 1000000) + 9000000,
            title,
            body,
            channelId: NOTIF_CHANNEL_ID,
            schedule: {
              at: new Date(Date.now() + 1500),
              allowWhileIdle: true,
            },
          },
        ],
      });
      return true;
    } catch {
      return false;
    }
  }

  const perm = await requestUpgradeNotificationPermission();
  if (perm !== 'granted') return false;
  return dispatchSystemNotification(title, body, 'molook-clash-test');
}
