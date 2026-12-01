import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  sanitizeSourceAgent,
  sanitizeSummary,
  sanitizeTags,
  parseTagsColumn,
  serializeTagsColumn,
} from "@/lib/artifact-meta";
import { parseDirectoryQuery } from "@/lib/directory-query";

describe("artifact-meta sanitization", () => {
  it("normalizes sourceAgent, summary, and deduplicated tags within caps", () => {
    expect(sanitizeSourceAgent("  Workbuddy   Desktop  ")).toBe("Workbuddy Desktop");
    expect(sanitizeSourceAgent("   ")).toBeNull();
    expect(sanitizeSourceAgent("a".repeat(100))?.length).toBe(64);

    expect(sanitizeSummary("First line\n  second line  ")).toBe("First line second line");
    expect(sanitizeSummary("x".repeat(600))?.length).toBe(500);

    expect(sanitizeTags(["Q4", "q4", " 竞品调研 ", "", "产品"])).toEqual(["Q4", "竞品调研", "产品"]);
    expect(sanitizeTags("Q4, 调研，产品")).toEqual(["Q4", "调研", "产品"]);
    expect(sanitizeTags(Array.from({ length: 15 }, (_, i) => `t${i}`)).length).toBe(10);

    const serialized = serializeTagsColumn(["Q4", "调研"]);
    expect(parseTagsColumn(serialized)).toEqual(["Q4", "调研"]);
    expect(parseTagsColumn("not-json")).toEqual([]);
  });

  it("parses Read-It-Later filter and tag in DirectoryQuery without clashing with view", () => {
    const q = parseDirectoryQuery(new URLSearchParams("filter=unread&tag=Q4&view=grid"));
    expect(q.filter).toBe("unread");
    expect(q.tag).toBe("Q4");
    expect(q.scope).toBe("owned");

    const pub = parseDirectoryQuery(new URLSearchParams("filter=unread"), "public");
    expect(pub.filter).toBe("all");
  });
});

describe("Read-It-Later DB watermarks and directory filtering", () => {
  let tmp: string;
  let prevDataDir: string | undefined;
  let prevDriver: string | undefined;

  beforeEach(async () => {
    tmp = mkdtempSync(path.join(tmpdir(), "verygist-m2-"));
    prevDataDir = process.env.ARTIFACT_DATA_DIR;
    prevDriver = process.env.ARTIFACT_DB_DRIVER;
    process.env.ARTIFACT_DATA_DIR = tmp;
    process.env.ARTIFACT_DB_DRIVER = "sqlite";
    const db = await import("@/lib/db");
    await db.closeDbForTests();
  });

  afterEach(async () => {
    const db = await import("@/lib/db");
    await db.closeDbForTests();
    if (prevDataDir === undefined) delete process.env.ARTIFACT_DATA_DIR;
    else process.env.ARTIFACT_DATA_DIR = prevDataDir;
    if (prevDriver === undefined) delete process.env.ARTIFACT_DB_DRIVER;
    else process.env.ARTIFACT_DB_DRIVER = prevDriver;
    rmSync(tmp, { recursive: true, force: true });
  });

  it("persists sourceAgent/summary/tags, auto-extracts markdown summary, tracks read/unread, and re-marks unread on new version", async () => {
    const db = await import("@/lib/db");
    const sites = await import("@/lib/sites");
    const reads = await import("@/lib/site-reads");
    const { readDirectory } = await import("@/lib/directory");

    const user = await db.upsertUser({
      authProvider: "oidc",
      providerSubject: "sub-m2-user",
      email: "owner@example.com",
      emailVerified: true,
      displayName: "Owner",
    });

    // 1. Create a markdown site without explicit summary -> auto-extracts summary
    const mdBytes = new TextEncoder().encode("# 周报\n\n这是本周的核心进展与指标复盘。\n");
    const createdMd = await sites.createSite(
      {
        mode: "file",
        filename: "weekly.md",
        bytes: mdBytes,
        sourceAgent: "Workbuddy",
        tags: ["周报", "Q4"],
      },
      { ownerId: user.id },
    );
    expect(createdMd.site.sourceAgent).toBe("Workbuddy");
    expect(createdMd.site.summary).toContain("这是本周的核心进展与指标复盘");
    expect(createdMd.site.tags).toEqual(["周报", "Q4"]);

    // 2. Freshly published site starts as UNREAD for the owner
    let dir = await readDirectory({ userId: user.id }, parseDirectoryQuery(new URLSearchParams("filter=unread")));
    expect(dir.filterCounts?.unread).toBe(1);
    expect(dir.sites.length).toBe(1);
    expect(dir.sites[0].unread).toBe(true);
    expect(dir.sites[0].sourceAgent).toBe("Workbuddy");
    expect(dir.sites[0].tags).toEqual(["周报", "Q4"]);

    // 3. Mark read at v1 -> disappears from Unread queue
    await reads.markSiteRead(user.id, createdMd.site.id, createdMd.version.id);
    const state1 = await reads.getSiteReadState(user.id, createdMd.site.id, createdMd.version.id);
    expect(state1.read).toBe(true);
    dir = await readDirectory({ userId: user.id }, parseDirectoryQuery(new URLSearchParams("filter=unread")));
    expect(dir.filterCounts?.unread).toBe(0);
    expect(dir.sites.length).toBe(0);

    // 4. Publish v2 -> automatically becomes UNREAD again because currentVersionId moved ahead
    const v2 = await sites.replaceDocument(
      createdMd.site.slug,
      { mode: "file", filename: "weekly.md", bytes: new TextEncoder().encode("# 周报 v2\n\n新增下周计划。\n") },
      { actor: { kind: "user", userId: user.id, anonId: null }, method: "api", ip: null, userAgent: null },
    );
    expect(v2 && !("conflict" in v2)).toBe(true);
    dir = await readDirectory({ userId: user.id }, parseDirectoryQuery(new URLSearchParams("filter=unread")));
    expect(dir.filterCounts?.unread).toBe(1);
    expect(dir.sites[0].unread).toBe(true);

    // 5. Mark read at v2, then explicitly mark unread (Save for later)
    if (v2 && !("conflict" in v2)) {
      await reads.markSiteRead(user.id, createdMd.site.id, v2.version.id);
      await reads.markSiteUnread(user.id, createdMd.site.id);
      const stateAfter = await reads.getSiteReadState(user.id, createdMd.site.id, v2.version.id);
      expect(stateAfter.read).toBe(false);
    }

    // 6. Update metadata and verify tag + summary search in directory
    const patched = await sites.updateSiteMetadata(createdMd.site.slug, {
      sourceAgent: "Codex",
      summary: "更新后的客户交付摘要",
      tags: ["客户交付", "Q4"],
    });
    expect(patched?.sourceAgent).toBe("Codex");
    expect(patched?.summary).toBe("更新后的客户交付摘要");
    expect(patched?.tags).toEqual(["客户交付", "Q4"]);

    const byTag = await readDirectory({ userId: user.id }, parseDirectoryQuery(new URLSearchParams("tag=客户交付")));
    expect(byTag.sites.map((s) => s.slug)).toEqual([createdMd.site.slug]);

    const byQuery = await readDirectory({ userId: user.id }, parseDirectoryQuery(new URLSearchParams("q=Codex")));
    expect(byQuery.sites.map((s) => s.slug)).toEqual([createdMd.site.slug]);
  });
});
