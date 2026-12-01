import "server-only";
import { rbacQuery } from "@/lib/db";

export interface SiteReadState {
  read: boolean;
  lastReadVersionId: string | null;
  readAt: number | null;
}

/** Mark a site as read at a specific version for a signed-in user (idempotent upsert). */
export async function markSiteRead(userId: string, siteId: string, versionId: string): Promise<void> {
  if (!userId || !siteId || !versionId) return;
  const now = Date.now();
  await rbacQuery(
    `INSERT INTO site_reads (user_id, site_id, last_read_version_id, read_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, site_id)
     DO UPDATE SET last_read_version_id = excluded.last_read_version_id, read_at = excluded.read_at`,
    [userId, siteId, versionId, now],
  );
}

/** Clear a user's read watermark so the site returns to their Unread / Read-It-Later queue. */
export async function markSiteUnread(userId: string, siteId: string): Promise<void> {
  if (!userId || !siteId) return;
  await rbacQuery("DELETE FROM site_reads WHERE user_id=$1 AND site_id=$2", [userId, siteId]);
}

/** Inspect whether the user has read the site's current version. */
export async function getSiteReadState(userId: string, siteId: string, currentVersionId: string): Promise<SiteReadState> {
  if (!userId || !siteId) return { read: false, lastReadVersionId: null, readAt: null };
  const [row] = await rbacQuery(
    "SELECT last_read_version_id, read_at FROM site_reads WHERE user_id=$1 AND site_id=$2",
    [userId, siteId],
  );
  if (!row) return { read: false, lastReadVersionId: null, readAt: null };
  const lastReadVersionId = String(row.last_read_version_id);
  return {
    read: lastReadVersionId === currentVersionId,
    lastReadVersionId,
    readAt: Number(row.read_at),
  };
}
