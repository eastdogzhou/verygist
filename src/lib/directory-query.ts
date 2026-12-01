import type { SiteSummary } from "@/lib/types";
import type { SitePermissions } from "@/lib/authz";
import type { FolderState } from "@/lib/folders";
export const DIRECTORY_PAGE_SIZE = 12;
export type DirectoryFilter = "all" | "unread" | "updated" | "comments";
export interface DirectoryQuery {
  page: number;
  q: string;
  sort: "updated" | "title";
  scope: "owned" | "collab" | "public";
  folder: string;
  sharing?: "all" | "private" | "shared";
  filter?: DirectoryFilter;
  tag?: string;
}
export function parseDirectoryQuery(
  params: URLSearchParams,
  scope?: DirectoryQuery["scope"],
): DirectoryQuery {
  const resolvedScope = scope ?? (params.get("tab") === "collab" ? "collab" : "owned");
  const sharing = params.get("sharing");
  const rawFilter = params.get("filter");
  const filter: DirectoryFilter =
    resolvedScope !== "public" && (rawFilter === "unread" || rawFilter === "updated" || rawFilter === "comments")
      ? rawFilter
      : "all";
  const tag = (params.get("tag") ?? "").trim().slice(0, 32);
  const page = Number(params.get("page") ?? 0);
  return {
    page: Number.isSafeInteger(page) ? Math.max(0, Math.min(100000, page)) : 0,
    q: (params.get("q") ?? "").trim().slice(0, 200),
    sort: params.get("sort") === "title" ? "title" : "updated",
    scope: resolvedScope,
    sharing: resolvedScope === "owned" && (sharing === "private" || sharing === "shared") ? sharing : "all",
    filter,
    ...(tag ? { tag } : {}),
    folder: (params.get("folder") ?? "all").slice(0, 100),
  };
}
export interface DirectoryPage {
  sites: SiteSummary[];
  permissions: Record<string, SitePermissions>;
  total: number;
  ownedTotal?: number;
  sharingCounts?: { all: number; private: number; shared: number };
  filterCounts?: { all: number; unread: number; updated: number; comments: number };
  query: DirectoryQuery;
  counts: { all: number; unfiled: number; byId: Record<string, number> };
  folders: FolderState;
}
