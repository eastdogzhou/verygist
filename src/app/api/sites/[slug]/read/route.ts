import type { NextResponse } from "next/server";
import { z } from "zod";
import { assertMutationOrigin } from "@/lib/request-auth";
import { resolveSession } from "@/lib/session";
import { getSiteView } from "@/lib/sites";
import { canReadSite } from "@/lib/share";
import { markSiteRead, markSiteUnread } from "@/lib/site-reads";
import { errorResponse, json } from "@/lib/api-http";

const bodySchema = z.object({ versionId: z.string().min(1).max(200).optional() }).optional();

/** Mark a site read at its current (or specified) version for the signed-in viewer. */
export async function POST(request: Request, context: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  try {
    const { slug } = await context.params;
    const view = await getSiteView(slug);
    if (!view || !(await canReadSite(request, view.site))) return json({ error: "site not found" }, 404);
    await assertMutationOrigin(request, view.site);
    const session = await resolveSession(request);
    if (!session) return json({ ok: true, read: true, persistence: "client" });
    let versionId = view.site.currentVersionId;
    const rawText = await request.text();
    if (rawText.trim()) {
      const parsed = bodySchema.parse(JSON.parse(rawText));
      if (parsed?.versionId) versionId = parsed.versionId;
    }
    await markSiteRead(session.userId, view.site.id, versionId);
    return json({ ok: true, read: true, versionId, persistence: "account" });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Clear the signed-in viewer's read watermark so the site returns to Read-It-Later (Unread). */
export async function DELETE(request: Request, context: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  try {
    const { slug } = await context.params;
    const view = await getSiteView(slug);
    if (!view || !(await canReadSite(request, view.site))) return json({ error: "site not found" }, 404);
    await assertMutationOrigin(request, view.site);
    const session = await resolveSession(request);
    if (!session) return json({ ok: true, read: false, persistence: "client" });
    await markSiteUnread(session.userId, view.site.id);
    return json({ ok: true, read: false, persistence: "account" });
  } catch (error) {
    return errorResponse(error);
  }
}
