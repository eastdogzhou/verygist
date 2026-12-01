// Native Markdown editorial renderer for document sites.
// Renders a .md / .markdown upload into a self-contained, responsive HTML reading page
// (index.html) that runs safely inside the sandboxed preview iframe with zero external
// network dependencies and full mobile/desktop typography.
import { Marked, type Tokens } from "marked";
import type { DocumentMeta } from "@/lib/types";

export interface MarkdownTocItem {
  depth: number;
  id: string;
  text: string;
}

const SAFE_LINK_PROTOCOL = /^(https?:|mailto:|tel:|#|\/)/i;
const SAFE_IMAGE_SRC = /^(https?:|data:image\/(png|jpeg|jpg|gif|webp|avif);base64,|\.?\/|[^:]+$)/i;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function encodeRelpath(relpath: string): string {
  return relpath.split("/").map(encodeURIComponent).join("/");
}

/** Strip YAML frontmatter block (`---\n...\n---`) if present at the top of a Markdown file. */
export function stripFrontmatter(markdown: string): string {
  const normalized = markdown.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!normalized.startsWith("---\n")) return normalized;
  const end = normalized.indexOf("\n---", 4);
  if (end < 0) return normalized;
  const after = normalized.slice(end + 4);
  if (after && !after.startsWith("\n")) return normalized;
  return after.replace(/^\n+/, "");
}

/** Pull a display title from the first ATX H1 heading (`# Title`), or null if absent. */
export function extractMarkdownTitle(markdown: string): string | null {
  const body = stripFrontmatter(markdown);
  const lines = body.split("\n");
  let inFence = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const h1 = /^#\s+(.+?)\s*#*\s*$/.exec(line);
    if (h1) {
      const cleaned = h1[1].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`~]/g, "").trim();
      if (cleaned) return cleaned.slice(0, 120);
    }
  }
  return null;
}

/** Pull a plain-text excerpt (<= 160 chars) from the first body paragraph for OG / share cards. */
export function extractMarkdownSummary(markdown: string, maxChars = 160): string | null {
  const body = stripFrontmatter(markdown);
  const lines = body.split("\n");
  let inFence = false;
  const paragraph: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (/^(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      if (paragraph.length) break;
      continue;
    }
    if (inFence) continue;
    if (!line) {
      if (paragraph.length) break;
      continue;
    }
    // Skip headings, horizontal rules, table rows, images-only lines, and blockquote markers for the lead summary
    if (/^(#{1,6}\s|[-*_]{3,}$|\||!\[)/.test(line)) {
      if (paragraph.length) break;
      continue;
    }
    paragraph.push(line.replace(/^>\s?/, "").replace(/^[-*+]\s+/, "").replace(/^\d+\.\s+/, ""));
  }
  const text = paragraph
    .join(" ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars - 1).trimEnd()}…`;
}

/** Build a deterministic, URL-safe heading ID supporting both Latin and CJK text. */
function makeSlugger(): (text: string) => string {
  const counts = new Map<string, number>();
  return (text: string) => {
    const base = text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 64) || "section";
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };
}

/** Estimate reading minutes for mixed CJK + Latin documents. */
function estimateReadingStats(markdown: string): { minutes: number; cjkChars: number; words: number } {
  const plain = stripFrontmatter(markdown)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`_\-[\]()!]/g, " ");
  const cjkMatches = plain.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu);
  const cjkChars = cjkMatches ? cjkMatches.length : 0;
  const latinWords = plain
    .replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  // ~400 CJK chars/min or ~220 English words/min
  const minutes = Math.max(1, Math.ceil(cjkChars / 400 + latinWords / 220));
  return { minutes, cjkChars, words: cjkChars + latinWords };
}

/** Render Markdown source into sanitized HTML + extracted TOC entries. */
export function renderMarkdownFragment(markdown: string): { html: string; toc: MarkdownTocItem[] } {
  const source = stripFrontmatter(markdown);
  const toc: MarkdownTocItem[] = [];
  const slugOf = makeSlugger();

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      html({ text }: Tokens.HTML | Tokens.Tag) {
        // Escape raw HTML in Markdown to prevent unescaped script/tag injection inside documents.
        return escapeHtml(text);
      },
      heading({ tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens);
        const plain = this.parser.parseInline(tokens, this.parser.textRenderer).replace(/\s+/g, " ").trim();
        const id = slugOf(plain);
        if (depth >= 1 && depth <= 4 && plain) {
          toc.push({ depth, id, text: plain });
        }
        return `<h${depth} id="${escapeHtml(id)}"><a class="md-anchor" href="#${escapeHtml(id)}" aria-label="${escapeHtml(plain)}">#</a>${inner}</h${depth}>\n`;
      },
      code({ text, lang }: Tokens.Code) {
        const cleanLang = (lang || "").trim().split(/\s+/)[0]?.toLowerCase() || "";
        const label = cleanLang || "text";
        if (cleanLang === "mermaid") {
          return `<figure class="md-code-block md-mermaid-block"><figcaption class="md-code-bar"><span class="md-code-lang">mermaid</span><button type="button" class="md-copy-btn" data-copy>Copy</button></figcaption><pre><code class="language-mermaid">${escapeHtml(text)}</code></pre></figure>\n`;
        }
        return `<figure class="md-code-block"><figcaption class="md-code-bar"><span class="md-code-lang">${escapeHtml(label)}</span><button type="button" class="md-copy-btn" data-copy>Copy</button></figcaption><pre><code${cleanLang ? ` class="language-${escapeHtml(cleanLang)}"` : ""}>${escapeHtml(text)}</code></pre></figure>\n`;
      },
      table(token: Tokens.Table) {
        const headerCells = token.header
          .map((cell, i) => {
            const align = token.align[i];
            const style = align ? ` style="text-align:${align}"` : "";
            return `<th${style}>${this.parser.parseInline(cell.tokens)}</th>`;
          })
          .join("");
        const bodyRows = token.rows
          .map((row) => {
            const cells = row
              .map((cell, i) => {
                const align = token.align[i];
                const style = align ? ` style="text-align:${align}"` : "";
                return `<td${style}>${this.parser.parseInline(cell.tokens)}</td>`;
              })
              .join("");
            return `<tr>${cells}</tr>`;
          })
          .join("");
        return `<div class="md-table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>\n`;
      },
      link({ href, title, tokens }: Tokens.Link) {
        const inner = this.parser.parseInline(tokens);
        const rawHref = (href || "").trim();
        const safeHref = SAFE_LINK_PROTOCOL.test(rawHref) ? rawHref : "#";
        const isExternal = /^https?:/i.test(safeHref);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        const relAttr = isExternal ? ` target="_blank" rel="noopener noreferrer"` : "";
        return `<a href="${escapeHtml(safeHref)}"${titleAttr}${relAttr}>${inner}</a>`;
      },
      image({ href, title, text }: Tokens.Image) {
        const rawHref = (href || "").trim();
        if (!SAFE_IMAGE_SRC.test(rawHref)) {
          return `<span class="md-img-fallback">${escapeHtml(text || "image")}</span>`;
        }
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        return `<img src="${escapeHtml(rawHref)}" alt="${escapeHtml(text || "")}"${titleAttr} loading="lazy">`;
      },
    },
  });

  const html = marked.parse(source, { async: false });
  return { html, toc };
}

function buildTocList(toc: readonly MarkdownTocItem[]): string {
  if (toc.length === 0) return "";
  const minDepth = Math.min(...toc.map((item) => item.depth));
  return `<ol class="md-toc-list">${toc
    .map((item) => {
      const level = Math.max(0, Math.min(3, item.depth - minDepth));
      return `<li class="md-toc-l${level}"><a href="#${escapeHtml(item.id)}" data-toc-id="${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`;
    })
    .join("")}</ol>`;
}

/**
 * Render a complete standalone editorial HTML reading page for a Markdown document.
 * Designed to execute inside a sandboxed iframe (opaque origin, no external CDN calls).
 */
export function renderMarkdownDocumentPage(meta: DocumentMeta, markdown: string): string {
  const { html, toc } = renderMarkdownFragment(markdown);
  const docTitle = extractMarkdownTitle(markdown) ?? meta.originalName.replace(/\.(md|markdown)$/i, "");
  const description = extractMarkdownSummary(markdown);
  const stats = estimateReadingStats(markdown);
  const hasToc = toc.length >= 2;
  const tocMarkup = hasToc ? buildTocList(toc) : "";
  const downloadHref = encodeRelpath(meta.originalRelpath);
  const readingMeta = `${stats.minutes} min read · ${stats.words.toLocaleString("en-US")} ${stats.cjkChars > stats.words / 2 ? "字" : "words"}`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(docTitle)}</title>
${description ? `<meta name="description" content="${escapeHtml(description)}">` : ""}
<style>
  :root {
    color-scheme: light dark;
    --paper: #fbfbf8;
    --surface: #f4f3ee;
    --surface-hover: #eceae2;
    --ink: #1c1e1b;
    --ink-2: #52574f;
    --ink-3: #7a8076;
    --border: #e5e3db;
    --accent: #557341;
    --accent-soft: rgba(85, 115, 65, 0.11);
    --code-bg: #f3f2ec;
    --code-bar: #eae8e0;
    --shadow: 0 1px 2px rgba(20, 23, 20, 0.04);
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      --paper: #141714;
      --surface: #1b1f1b;
      --surface-hover: #242924;
      --ink: #e8eae5;
      --ink-2: #a9b0a4;
      --ink-3: #7e8679;
      --border: #282e27;
      --accent: #8fb46f;
      --accent-soft: rgba(143, 180, 111, 0.14);
      --code-bg: #1a1e1a;
      --code-bar: #222722;
      --shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
    }
  }
  :root[data-theme="dark"] {
    --paper: #141714;
    --surface: #1b1f1b;
    --surface-hover: #242924;
    --ink: #e8eae5;
    --ink-2: #a9b0a4;
    --ink-3: #7e8679;
    --border: #282e27;
    --accent: #8fb46f;
    --accent-soft: rgba(143, 180, 111, 0.14);
    --code-bg: #1a1e1a;
    --code-bar: #222722;
    --shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  }
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", "Segoe UI", sans-serif;
    font-size: 16px;
    line-height: 1.82;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  .md-progress {
    position: fixed; top: 0; left: 0; right: 0; height: 2px; z-index: 40;
    background: transparent; pointer-events: none;
  }
  .md-progress > span {
    display: block; height: 100%; width: 0%;
    background: var(--accent); transition: width 80ms linear;
  }
  .md-bar {
    position: sticky; top: 0; z-index: 30;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 18px;
    background: color-mix(in srgb, var(--paper) 88%, transparent);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
  }
  .md-bar-meta {
    display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;
  }
  .md-file {
    font-size: 13px; font-weight: 600; color: var(--ink);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .md-stats {
    font-size: 12px; color: var(--ink-3); white-space: nowrap; flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }
  .md-bar-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .md-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 32px; padding: 0 11px; border-radius: 7px;
    border: 1px solid var(--border); background: var(--surface); color: var(--ink-2);
    font: inherit; font-size: 12.5px; font-weight: 500; text-decoration: none;
    cursor: pointer; white-space: nowrap; transition: background 120ms ease, color 120ms ease;
  }
  .md-btn:hover { background: var(--surface-hover); color: var(--ink); }
  .md-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .md-shell {
    max-width: ${hasToc ? "1060px" : "760px"};
    margin: 0 auto;
    padding: 36px 24px 88px;
    display: grid;
    grid-template-columns: ${hasToc ? "minmax(0, 1fr) 232px" : "minmax(0, 1fr)"};
    gap: 52px;
    align-items: start;
  }
  .md-article { min-width: 0; max-width: 72ch; width: 100%; margin: 0 auto; }
  .md-toc-mobile {
    display: none;
    margin: 0 0 24px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--surface);
    padding: 10px 14px;
  }
  .md-toc-mobile summary {
    cursor: pointer; font-size: 13px; font-weight: 600; color: var(--ink-2);
    list-style: none; display: flex; align-items: center; justify-content: space-between;
  }
  .md-toc-mobile summary::-webkit-details-marker { display: none; }
  .md-toc-mobile summary::after { content: "+"; font-size: 15px; color: var(--ink-3); }
  .md-toc-mobile[open] summary::after { content: "−"; }
  .md-toc-desktop {
    position: sticky; top: 72px;
    max-height: calc(100vh - 96px); overflow-y: auto;
    padding-left: 16px; border-left: 1px solid var(--border);
  }
  .md-toc-title {
    margin: 0 0 10px; font-size: 11px; font-weight: 600;
    letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-3);
  }
  .md-toc-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
  .md-toc-mobile .md-toc-list { margin-top: 10px; }
  .md-toc-list a {
    display: block; font-size: 13px; line-height: 1.45; color: var(--ink-2);
    text-decoration: none; padding: 3px 0; border-radius: 4px;
    overflow: hidden; text-overflow: ellipsis;
  }
  .md-toc-list a:hover, .md-toc-list a.is-active { color: var(--accent); font-weight: 500; }
  .md-toc-l1 { padding-left: 12px; }
  .md-toc-l2 { padding-left: 24px; }
  .md-toc-l3 { padding-left: 36px; }
  /* Editorial typography */
  .md-article > :first-child { margin-top: 0; }
  .md-article h1, .md-article h2, .md-article h3, .md-article h4 {
    position: relative; scroll-margin-top: 72px;
    font-weight: 700; line-height: 1.32; letter-spacing: -0.015em; color: var(--ink);
  }
  .md-article h1 { font-size: clamp(1.65rem, 3vw, 2.05rem); margin: 0 0 20px; padding-bottom: 14px; border-bottom: 1px solid var(--border); }
  .md-article h2 { font-size: clamp(1.28rem, 2.2vw, 1.45rem); margin: 40px 0 14px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
  .md-article h3 { font-size: 1.12rem; margin: 28px 0 10px; }
  .md-article h4 { font-size: 1rem; margin: 22px 0 8px; color: var(--ink-2); }
  .md-anchor {
    position: absolute; left: -20px; opacity: 0; color: var(--ink-3);
    text-decoration: none; font-weight: 400; padding-right: 6px;
    transition: opacity 120ms ease;
  }
  .md-article :is(h1, h2, h3, h4):hover .md-anchor, .md-anchor:focus-visible { opacity: 1; }
  .md-article p { margin: 0 0 16px; }
  .md-article a { color: var(--accent); text-underline-offset: 3px; text-decoration-thickness: 1px; }
  .md-article a:hover { text-decoration-thickness: 2px; }
  .md-article ul, .md-article ol { margin: 0 0 18px; padding-left: 24px; }
  .md-article li { margin: 6px 0; }
  .md-article li > p { margin-bottom: 8px; }
  .md-article input[type="checkbox"] { accent-color: var(--accent); margin-right: 6px; }
  .md-article blockquote {
    margin: 20px 0; padding: 12px 18px;
    border-left: 3px solid var(--accent);
    background: var(--accent-soft);
    border-radius: 0 8px 8px 0;
    color: var(--ink-2);
  }
  .md-article blockquote > :last-child { margin-bottom: 0; }
  .md-article hr { border: 0; border-top: 1px solid var(--border); margin: 32px 0; }
  .md-article img { max-width: 100%; height: auto; border-radius: 8px; display: block; margin: 18px auto; }
  .md-article :not(pre) > code {
    font-family: "SF Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;
    font-size: 0.88em; padding: 2px 6px; border-radius: 5px;
    background: var(--code-bg); border: 1px solid var(--border);
    word-break: break-word;
  }
  .md-code-block {
    margin: 20px 0; border-radius: 10px; overflow: hidden;
    border: 1px solid var(--border); background: var(--code-bg); box-shadow: var(--shadow);
  }
  .md-code-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 6px 12px; background: var(--code-bar); border-bottom: 1px solid var(--border);
    font-size: 11.5px; color: var(--ink-3);
  }
  .md-code-lang { font-family: "SF Mono", ui-monospace, Menlo, monospace; text-transform: uppercase; letter-spacing: 0.05em; }
  .md-copy-btn {
    border: 1px solid var(--border); background: var(--paper); color: var(--ink-2);
    border-radius: 5px; padding: 2px 8px; font: inherit; font-size: 11.5px; cursor: pointer;
  }
  .md-copy-btn:hover { color: var(--ink); border-color: var(--ink-3); }
  .md-code-block pre {
    margin: 0; padding: 14px 16px; overflow-x: auto; -webkit-overflow-scrolling: touch;
    font-family: "SF Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;
    font-size: 13.5px; line-height: 1.62;
  }
  .md-code-block code { font-family: inherit; }
  .md-table-wrap {
    margin: 22px 0; overflow-x: auto; -webkit-overflow-scrolling: touch;
    border: 1px solid var(--border); border-radius: 10px; background: var(--paper);
  }
  .md-article table { width: 100%; border-collapse: collapse; font-size: 14.5px; line-height: 1.55; }
  .md-article th, .md-article td {
    padding: 10px 14px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top;
  }
  .md-article thead th {
    background: var(--surface); font-weight: 600; color: var(--ink); white-space: nowrap;
  }
  .md-article tbody tr:last-child td { border-bottom: 0; }
  .md-article tbody tr:hover { background: var(--surface); }
  .md-img-fallback {
    display: inline-block; padding: 2px 8px; border-radius: 5px;
    background: var(--surface); color: var(--ink-2); font-size: 13px;
  }
  body.is-thumb .md-bar, body.is-thumb .md-progress, body.is-thumb .md-toc-desktop, body.is-thumb .md-toc-mobile { display: none !important; }
  body.is-thumb .md-shell { padding: 20px; grid-template-columns: 1fr; }
  @media (max-width: 1079px) {
    .md-shell { grid-template-columns: minmax(0, 1fr); padding: 22px 18px 64px; gap: 0; }
    .md-toc-desktop { display: none; }
    .md-toc-mobile { display: block; }
    .md-anchor { display: none; }
  }
  @media (max-width: 640px) {
    body { font-size: 15.5px; line-height: 1.78; }
    .md-bar { padding: 8px 14px; }
    .md-stats { display: none; }
    .md-btn { min-height: 36px; padding: 0 10px; }
    .md-shell { padding: 18px 16px 56px; }
    .md-article th, .md-article td { padding: 8px 10px; font-size: 13.5px; }
  }
</style>
</head>
<body>
<div class="md-progress" aria-hidden="true"><span id="md-progress-bar"></span></div>
<header class="md-bar">
  <div class="md-bar-meta">
    <span class="md-file">${escapeHtml(meta.originalName)}</span>
    <span class="md-stats">${escapeHtml(readingMeta)}</span>
  </div>
  <div class="md-bar-actions">
    <button type="button" class="md-btn" id="md-theme-toggle" aria-label="Toggle color theme">Theme</button>
    <a class="md-btn" href="${escapeHtml(downloadHref)}">Download .md</a>
  </div>
</header>
<div class="md-shell">
  <main class="md-article">
    ${hasToc ? `<details class="md-toc-mobile"><summary>Outline (${toc.length})</summary>${tocMarkup}</details>` : ""}
    ${html}
  </main>
  ${hasToc ? `<aside class="md-toc-desktop" aria-label="Document outline"><p class="md-toc-title">On this page</p>${tocMarkup}</aside>` : ""}
</div>
<script>
(function () {
  if (new URLSearchParams(location.search).has("thumb")) {
    document.body.classList.add("is-thumb");
    return;
  }
  var bar = document.getElementById("md-progress-bar");
  function updateProgress() {
    if (!bar) return;
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    bar.style.width = pct.toFixed(1) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  var toggle = document.getElementById("md-theme-toggle");
  var root = document.documentElement;
  function currentTheme() {
    var explicit = root.getAttribute("data-theme");
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function syncThemeLabel() {
    if (!toggle) return;
    toggle.textContent = currentTheme() === "dark" ? "Light" : "Dark";
  }
  if (toggle) {
    syncThemeLabel();
    toggle.addEventListener("click", function () {
      root.setAttribute("data-theme", currentTheme() === "dark" ? "light" : "dark");
      syncThemeLabel();
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var code = btn.closest(".md-code-block") && btn.closest(".md-code-block").querySelector("code");
      if (!code) return;
      var text = code.textContent || "";
      var done = function () {
        var orig = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = orig; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      }
    });
  });

  var tocLinks = Array.from(document.querySelectorAll(".md-toc-desktop a[data-toc-id]"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var linkById = new Map(tocLinks.map(function (a) { return [a.getAttribute("data-toc-id"), a]; }));
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (a) { a.classList.remove("is-active"); });
        var hit = linkById.get(entry.target.id);
        if (hit) hit.classList.add("is-active");
      });
    }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
    tocLinks.forEach(function (a) {
      var target = document.getElementById(a.getAttribute("data-toc-id") || "");
      if (target) observer.observe(target);
    });
  }
})();
</script>
</body>
</html>`;
}
