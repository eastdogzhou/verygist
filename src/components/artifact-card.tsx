"use client";
import ArtifactCover from "@/components/artifact-cover";
import ProgressivePreview from "@/components/progressive-preview";

// A site as a picture with a caption: the live thumbnail, the title, one line of meta. The whole
// card is the link. Optional owner actions sit outside the navigation link.
import SiteLink from "@/components/site-link";
import type { ReactNode } from "react";
import type { SiteSummary } from "@/lib/types";
import { useLocale, useT } from "@/components/locale-provider";
import { relTime } from "@/lib/rel-time";

export function kindLabel(kind: SiteSummary["kind"], t: (k: string) => string): string {
  return kind === "single" ? t("Web page") : kind === "document" ? t("Document") : t("Site folder");
}

export default function ArtifactCard({ site, note, actions, href, preview, sharingStatus, unread, onTagClick }: { site: SiteSummary; note?: string; actions?: ReactNode; href?: string; preview?: string; sharingStatus?: ReactNode; unread?: boolean; onTagClick?: (tag: string) => void }) {
  const t = useT();
  const locale = useLocale();
  const isUnread = unread ?? Boolean(site.unread);
  return (
    <article className={`artifact-card${isUnread ? " is-unread" : ""}`}>
      <SiteLink slug={site.slug} href={href ?? `/s/${site.slug}`} className="artifact-card-link" aria-label={t("Open {title}", { title: site.title })}>
        <div className="preview">
          {/* Same posture as the home grid's thumbnails: no scripts, not focusable, display only. */}
          {site.kind === "document" ? <ArtifactCover site={site} /> : <ProgressivePreview key={`${site.slug}:${site.updatedAt}:${preview ?? ""}`} site={site} src={preview ?? `/api/preview/${site.slug}?thumb=1`} />}
        </div>
        <p className="recent-title">
          {isUnread && <span className="unread-dot" title={t("Unread")} aria-label={t("Unread")} />}
          {site.title}
        </p>
        {site.summary && <p className="artifact-card-summary">{site.summary}</p>}
      </SiteLink>
      {actions && <div className="artifact-card-actions">{actions}</div>}
      <div className="artifact-card-badges">
        {site.officialVersionId && <SiteLink slug={site.slug} className="official-pill" href={`/s/${site.slug}?version=${encodeURIComponent(site.officialVersionId)}`}>{t("Official v{n}", { n: site.officialVersionNumber ?? "" })}</SiteLink>}
        {site.sourceAgent && <span className="meta-pill agent-pill">{site.sourceAgent}</span>}
        {Boolean(site.openCommentCount && site.openCommentCount > 0) && <span className="meta-pill comment-pill">{t("{n} open comments", { n: site.openCommentCount! })}</span>}
        {site.tags?.slice(0, 3).map((tag) =>
          onTagClick ? (
            <button key={tag} type="button" className="meta-pill tag-pill" onClick={() => onTagClick(tag)}>#{tag}</button>
          ) : (
            <span key={tag} className="meta-pill tag-pill">#{tag}</span>
          ),
        )}
      </div>
      {sharingStatus}
      <p className="recent-meta">{kindLabel(site.kind, t)} · {note ?? relTime(site.updatedAt, t, locale)}</p>
    </article>
  );
}
