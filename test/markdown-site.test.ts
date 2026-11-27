import { describe, it, expect, beforeEach } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  extractMarkdownSummary,
  extractMarkdownTitle,
  renderMarkdownDocumentPage,
  renderMarkdownFragment,
} from "@/lib/markdown-site";
import { documentFormatOf, needsConversion, sniffsAsDocument, refreshDocumentWrapper } from "@/lib/document-site";
import { extractDescription, normalizeUpload, resolveUploadTarget, resolveUploadTargetForSite } from "@/lib/upload";
import { extractText } from "@/lib/site-text";
import { supportsChunkedSingleFile, uploadFileKind } from "@/lib/upload-contract";
import { packageForFiles } from "@/lib/package-upload-client";
import manifest from "@/app/manifest";

const SAMPLE_MD = `---
author: Workbuddy
date: 2026-11-27
---

# Q4 市场调研与增长策略

这是第一段用于分享卡片预览的摘要说明，包含 [链接](https://example.com) 和 **重点数据**。

## 1. 竞品对比

| 产品 | 定位 | 移动端体验 |
| --- | --- | --- |
| verygist | AI 交付物资产库 | 原生排版 |
| 传统网盘 | 文件存储 | 需下载 |

## 2. 接入示例

\`\`\`ts
const slug = "demo-report";
console.log(slug);
\`\`\`

\`\`\`mermaid
graph LR
  A[AI 生成] --> B[verygist]
\`\`\`

## 3. 安全测试

<script>alert("xss")</script>

[bad](javascript:alert(1))
`;

describe("Markdown native editorial renderer", () => {
  it("recognizes .md and .markdown as document format without office conversion", () => {
    expect(documentFormatOf("report.md")).toBe("md");
    expect(documentFormatOf("notes.MARKDOWN")).toBe("md");
    expect(needsConversion("md")).toBe(false);
    expect(uploadFileKind("report.md")).toBe("document");
    expect(uploadFileKind("notes.markdown")).toBe("document");
    expect(supportsChunkedSingleFile("report.md")).toBe(true);
    expect(supportsChunkedSingleFile("notes.markdown")).toBe(true);
  });

  it("does not route a single .md file into a file package", () => {
    const file = new File(["# Hi"], "brief.md", { type: "text/markdown" });
    expect(packageForFiles([{ path: "brief.md", file }])).toBeUndefined();
  });

  it("rejects binary bytes with NUL when sniffing markdown", () => {
    expect(sniffsAsDocument("md", new TextEncoder().encode("# Hello 世界"))).toBe(true);
    expect(sniffsAsDocument("md", new Uint8Array([0x23, 0x20, 0x00, 0x61]))).toBe(false);
  });

  it("extracts H1 title and lead paragraph summary ignoring YAML frontmatter", () => {
    expect(extractMarkdownTitle(SAMPLE_MD)).toBe("Q4 市场调研与增长策略");
    const summary = extractMarkdownSummary(SAMPLE_MD);
    expect(summary).toContain("这是第一段用于分享卡片预览的摘要说明");
    expect(summary).toContain("链接");
    expect(summary).toContain("重点数据");
    expect(summary).not.toContain("author: Workbuddy");
  });

  it("renders editorial HTML with TOC, scrollable tables, code blocks, and escaped raw HTML / XSS", () => {
    const { html, toc } = renderMarkdownFragment(SAMPLE_MD);
    expect(toc.length).toBe(4);
    expect(toc[0].text).toBe("Q4 市场调研与增长策略");
    expect(html).toContain('<div class="md-table-wrap"><table>');
    expect(html).toContain('class="language-ts"');
    expect(html).toContain('class="language-mermaid"');
    // Raw script tag must be escaped, never executable
    expect(html).not.toContain("<script>alert");
    expect(html).toContain("&lt;script&gt;alert");
    // javascript: links must be neutralized
    expect(html).not.toContain("javascript:alert");

    const fullHtml = renderMarkdownDocumentPage(
      { format: "md", originalName: "q4-strategy.md", originalRelpath: "original/q4-strategy.md" },
      SAMPLE_MD,
    );
    expect(fullHtml).toContain("<title>Q4 市场调研与增长策略</title>");
    expect(fullHtml).toContain('name="description"');
    expect(extractDescription(fullHtml)).toContain("这是第一段用于分享卡片预览的摘要说明");
    expect(fullHtml).toContain('href="original/q4-strategy.md"');
    expect(fullHtml).toContain("md-toc-desktop");
    expect(fullHtml).toContain("md-toc-mobile");
    // refreshDocumentWrapper leaves Markdown HTML untouched (no doc-config island)
    expect(refreshDocumentWrapper(fullHtml)).toBeNull();
  });

  it("normalizes single .md upload into a document site with index.html and original/*.md", () => {
    const bytes = new TextEncoder().encode(SAMPLE_MD);
    const normalized = normalizeUpload({ mode: "file", filename: "q4-strategy.md", bytes });
    expect(normalized.kind).toBe("document");
    expect(normalized.title).toBe("Q4 市场调研与增长策略");
    expect(normalized.entry).toBe("index.html");
    expect(normalized.files.map((f) => f.relpath).sort()).toEqual(["index.html", "original/q4-strategy.md"]);
  });

  it("supports chunked upload target resolution for single .md files", () => {
    const target = resolveUploadTarget(["q4-strategy.md"]);
    expect(target.kind).toBe("document");
    if (target.kind === "document") {
      expect(target.document.format).toBe("md");
    }
    const updateTarget = resolveUploadTargetForSite("document", ["v2.markdown"]);
    expect(updateTarget.kind).toBe("document");
  });

  it("extracts searchable plain text from markdown document sites", async () => {
    const bytes = new TextEncoder().encode(SAMPLE_MD);
    const text = await extractText({
      kind: "document",
      entry: "index.html",
      files: ["index.html", "original/q4-strategy.md"],
      readUpTo: async () => ({ bytes, total: bytes.byteLength }),
    });
    expect(text).toContain("Q4 市场调研与增长策略");
    expect(text).toContain("原生排版");
  });

  it("exports a valid PWA manifest pointing to /me", () => {
    const m = manifest();
    expect(m.short_name).toBe("verygist");
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/me");
    expect(m.theme_color).toBe("#557341");
  });
});

describe("Markdown site end-to-end storage & preview", () => {
  let tmp: string;
  beforeEach(() => {
    tmp = mkdtempSync(path.join(tmpdir(), "verygist-md-"));
    return () => rmSync(tmp, { recursive: true, force: true });
  });

  it("honors explicit title over H1 when provided", () => {
    const bytes = new TextEncoder().encode(SAMPLE_MD);
    const normalized = normalizeUpload({ mode: "file", filename: "q4.md", bytes, title: "自定义汇报标题" });
    expect(normalized.title).toBe("自定义汇报标题");
  });
});
