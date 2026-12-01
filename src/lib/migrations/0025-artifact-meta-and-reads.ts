import type { RbacQuery } from "@/lib/rbac-store";

/**
 * Add lightweight artifact metadata columns (`source_agent`, `summary`, `tags`)
 * and per-user read watermarks (`site_reads`) for Read-It-Later views.
 */
export const statements = [
  "ALTER TABLE sites ADD COLUMN IF NOT EXISTS source_agent TEXT",
  "ALTER TABLE sites ADD COLUMN IF NOT EXISTS summary TEXT",
  "ALTER TABLE sites ADD COLUMN IF NOT EXISTS tags TEXT",
  `CREATE TABLE IF NOT EXISTS site_reads (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    last_read_version_id TEXT NOT NULL,
    read_at BIGINT NOT NULL,
    PRIMARY KEY (user_id, site_id)
  )`,
  "CREATE INDEX IF NOT EXISTS idx_site_reads_user ON site_reads(user_id, read_at DESC)",
];

export async function up(q: RbacQuery, dialect: "postgres" | "sqlite"): Promise<void> {
  if (dialect === "postgres") {
    for (const sql of statements) await q(sql);
    return;
  }
  const existing = new Set((await q("PRAGMA table_info(sites)")).map((c) => String(c.name)));
  const columns: Array<[string, string]> = [
    ["source_agent", statements[0]],
    ["summary", statements[1]],
    ["tags", statements[2]],
  ];
  for (const [col, sql] of columns) {
    if (!existing.has(col)) await q(sql.replace("ADD COLUMN IF NOT EXISTS", "ADD COLUMN"));
  }
  await q(statements[3]);
  await q(statements[4]);
}
