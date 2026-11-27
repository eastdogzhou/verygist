// Browser-local Read-It-Later watermarks (slug -> last read versionId or updatedAt marker)
// used when browsing without a signed-in account so Read-It-Later still works seamlessly.

const STORAGE_KEY = "verygist:read-watermarks:v1";
const EVENT_NAME = "verygist:reads-changed";

export type LocalReadMap = Record<string, string>;

const EMPTY_MAP: LocalReadMap = Object.freeze({});
let cachedRaw: string | null | undefined = undefined;
let cachedMap: LocalReadMap = EMPTY_MAP;

export function readLocalWatermarks(): LocalReadMap {
  if (typeof window === "undefined") return EMPTY_MAP;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedMap;
    cachedRaw = raw;
    if (!raw) {
      cachedMap = EMPTY_MAP;
      return cachedMap;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") {
      cachedMap = EMPTY_MAP;
      return cachedMap;
    }
    const out: LocalReadMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string") out[k] = v;
    }
    cachedMap = out;
    return cachedMap;
  } catch {
    return EMPTY_MAP;
  }
}

export function getServerLocalWatermarks(): LocalReadMap {
  return EMPTY_MAP;
}

function writeLocalWatermarks(map: LocalReadMap): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(map);
    cachedRaw = raw;
    cachedMap = { ...map };
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    /* Storage quota or private mode; ignore silently. */
  }
}

/** Mark a site read locally at a version token (versionId or updatedAt timestamp string). */
export function markLocalRead(slug: string, versionToken: string): void {
  const map = { ...readLocalWatermarks() };
  if (map[slug] === versionToken) return;
  map[slug] = versionToken;
  writeLocalWatermarks(map);
}

/** Remove a site's local read mark so it re-appears in the Unread queue. */
export function markLocalUnread(slug: string): void {
  const map = { ...readLocalWatermarks() };
  if (!(slug in map)) return;
  delete map[slug];
  writeLocalWatermarks(map);
}

/** Subscribe to local Read-It-Later changes across tabs and in-page updates. */
export function subscribeLocalReads(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  const onLocal = () => {
    cachedRaw = undefined;
    listener();
  };
  window.addEventListener(EVENT_NAME, onLocal);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT_NAME, onLocal);
    window.removeEventListener("storage", onStorage);
  };
}
