// Lightweight artifact metadata helpers shared across upload, PATCH, MCP, and DB mappers.

export const MAX_SOURCE_AGENT_LENGTH = 64;
export const MAX_SUMMARY_LENGTH = 500;
export const MAX_TAG_COUNT = 10;
export const MAX_TAG_LENGTH = 32;

/** Normalize an optional source agent label (e.g. "Workbuddy", "Codex", "Claude"). */
export function sanitizeSourceAgent(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, MAX_SOURCE_AGENT_LENGTH) : null;
}

/** Normalize an optional short artifact summary for cards, Read-It-Later, and OG fallback. */
export function sanitizeSummary(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, MAX_SUMMARY_LENGTH) : null;
}

/** Normalize an optional list (or comma-separated string) of artifact tags. */
export function sanitizeTags(raw: unknown): string[] {
  const items: string[] = Array.isArray(raw)
    ? raw.filter((v): v is string => typeof v === "string")
    : typeof raw === "string"
      ? raw.split(/[,，\n]/)
      : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const cleaned = item.replace(/\s+/g, " ").trim().slice(0, MAX_TAG_LENGTH);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= MAX_TAG_COUNT) break;
  }
  return out;
}

/** Parse a stored JSON `tags` column into a clean string array. */
export function parseTagsColumn(raw: unknown): string[] {
  if (Array.isArray(raw)) return sanitizeTags(raw);
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? sanitizeTags(parsed) : [];
  } catch {
    return [];
  }
}

/** Serialize normalized tags to JSON for storage, or null when empty. */
export function serializeTagsColumn(tags: readonly string[] | null | undefined): string | null {
  if (!tags || tags.length === 0) return null;
  const clean = sanitizeTags(tags);
  return clean.length > 0 ? JSON.stringify(clean) : null;
}
