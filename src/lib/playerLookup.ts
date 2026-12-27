const NAME_CACHE_KEY = 'coc_player_name_cache_v1';
const LOOKUP_TIMEOUT_MS = 6000;

export function normalizePlayerTag(tag: string): string {
  const cleaned = tag.trim().toUpperCase().replace(/^#+/, '').replace(/\s+/g, '');
  return cleaned ? `#${cleaned}` : '';
}

export function isTagLikeName(name: string, rawTag?: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return false;
  if (rawTag) {
    const normTag = normalizePlayerTag(rawTag);
    const normName = normalizePlayerTag(trimmed);
    if (normTag && normName === normTag && (trimmed.startsWith('#') || trimmed.toUpperCase() === normTag.slice(1))) {
      return true;
    }
  }
  return /^#[0-9A-Z]{3,}$/i.test(trimmed);
}

function readNameCache(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(NAME_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function writeNameCache(tag: string, name: string): void {
  if (typeof window === 'undefined') return;
  try {
    const cache = readNameCache();
    cache[tag] = name;
    const keys = Object.keys(cache);
    if (keys.length > 50) {
      delete cache[keys[0]];
    }
    window.localStorage.setItem(NAME_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedVillageName(tag: string): string | null {
  const normalized = normalizePlayerTag(tag);
  if (!normalized) return null;
  const cached = readNameCache()[normalized];
  return typeof cached === 'string' && cached.trim() ? cached.trim() : null;
}

interface SearchApiResponse {
  items?: Array<{
    name?: string;
    tag?: string;
  }>;
}

/**
 * Fetches the real in-game Clash of Clans player name for a given player tag
 * using the public ClashKing search endpoint (CORS-enabled, no API key required).
 */
export async function fetchVillageNameByTag(tag: string): Promise<string | null> {
  const normalized = normalizePlayerTag(tag);
  if (!normalized) return null;

  const cached = getCachedVillageName(normalized);
  if (cached) return cached;

  const query = normalized.slice(1);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);

  try {
    const res = await fetch(
      `https://api.clashk.ing/v2/player/search?query=${encodeURIComponent(query)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as SearchApiResponse;
    const items = Array.isArray(json.items) ? json.items : [];
    const exact = items.find(
      (item) => typeof item.tag === 'string' && normalizePlayerTag(item.tag) === normalized
    );
    const name = exact?.name?.trim();
    if (!name) return null;
    const cleanName = name.slice(0, 24);
    writeNameCache(normalized, cleanName);
    return cleanName;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
