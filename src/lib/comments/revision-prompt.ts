// Build a structured AI revision prompt from comment threads so non-developer users
// can paste review feedback straight into Workbuddy, Codex Desktop, Claude, or Cursor
// and get the artifact updated in place.
import type { CommentThreadDetail } from "@/lib/comments/contracts";
import { commentAnchorLabel } from "@/lib/comments/presentation";

export interface RevisionPromptInput {
  slug: string;
  versionId: string;
  url?: string;
  threads: readonly CommentThreadDetail[];
  locale?: string;
}

function threadQuote(detail: CommentThreadDetail): string | null {
  const anchor = detail.thread.anchor;
  if ((anchor.kind === "html" || anchor.kind === "pdf") && anchor.quote?.exact?.trim()) {
    return anchor.quote.exact.trim();
  }
  const excerpt = detail.thread.context?.excerpt;
  if (excerpt && excerpt.trim()) return excerpt.trim();
  return null;
}

function activeMessages(detail: CommentThreadDetail): { author: string; body: string }[] {
  const out: { author: string; body: string }[] = [];
  for (const m of detail.messages.items) {
    if (m.content.state !== "visible") continue;
    const body = m.content.body.trim();
    if (!body) continue;
    out.push({
      author: m.authorDisplayName?.trim() || "Reviewer",
      body,
    });
  }
  return out;
}

/**
 * Format one or more comment threads into a clean, copy-ready prompt instructing
 * any AI assistant to revise the existing verygist artifact in place.
 * Returns null if there are no active visible messages to revise.
 */
export function buildRevisionPrompt(input: RevisionPromptInput): string | null {
  const isZh = input.locale?.toLowerCase().startsWith("zh");
  const usable = input.threads
    .map((detail) => ({ detail, messages: activeMessages(detail) }))
    .filter((item) => item.messages.length > 0);
  if (usable.length === 0) return null;

  const lines: string[] = [];
  if (isZh) {
    lines.push("请根据以下批注意见修改这份作品，并在原作品上直接更新发布新版本（不要新建重复作品）：");
    lines.push("");
    lines.push(`- 作品标识 (slug): ${input.slug}`);
    lines.push(`- 基准版本 (expected_version): ${input.versionId}`);
    if (input.url) lines.push(`- 作品链接: ${input.url}`);
    lines.push("");
    lines.push("## 待处理修改意见");
  } else {
    lines.push("Please revise this artifact based on the feedback below and update the same artifact in place as a new version (do not publish a duplicate):");
    lines.push("");
    lines.push(`- Artifact slug: ${input.slug}`);
    lines.push(`- Base version (expected_version): ${input.versionId}`);
    if (input.url) lines.push(`- Artifact URL: ${input.url}`);
    lines.push("");
    lines.push("## Feedback to address");
  }

  usable.forEach(({ detail, messages }, idx) => {
    const quote = threadQuote(detail);
    const location = commentAnchorLabel(detail.thread.anchor, quote, (key, vars) => {
      if (key === "Comment on the whole file") return isZh ? "整份文件" : "Whole file";
      if (key === "Page {page}" && vars?.page !== undefined) return isZh ? `第 ${vars.page} 页` : `Page ${vars.page}`;
      return key;
    });
    lines.push("");
    lines.push(`### ${idx + 1}. ${location}`);
    if (quote) {
      const clipped = quote.length > 180 ? `${quote.slice(0, 179)}…` : quote;
      lines.push(isZh ? `> 原文位置：「${clipped}」` : `> Quoted passage: "${clipped}"`);
    }
    for (const msg of messages) {
      lines.push(`- **${msg.author}**: ${msg.body}`);
    }
  });

  lines.push("");
  if (isZh) {
    lines.push("修改要求：逐条落实以上反馈，保持其余内容与排版风格一致；如已连接 verygist MCP，请直接更新该作品的新版本。");
  } else {
    lines.push("Instructions: Address every item above while keeping unrelated sections and styling intact. If connected via verygist MCP, update this slug in place with a new version.");
  }
  return lines.join("\n");
}
