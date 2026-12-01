// Real-browser E2E for verygist v1.0 (M1 Markdown + PWA, M2 Read-It-Later + Metadata, M3 Desktop AI Guide + Client Delivery).
// Gated on VIEWER_E2E_URL (same convention as test/document-viewer.e2e.test.ts).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "puppeteer-core";

const baseUrl = (process.env.VIEWER_E2E_URL || "").replace(/\/+$/, "");
const chromePath = process.env.E2E_CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const launchOptions = { executablePath: chromePath, headless: true, args: process.env.CI ? ["--no-sandbox"] : [] };

const SAMPLE_MARKDOWN = `---
author: Workbuddy
---

# Q4 产品增长与客户交付复盘

这是非常吉思特的端到端测试摘要段落，用于验证微信与 Open Graph 分享卡片摘要以及桌面与移动端阅读排版。

## 核心指标对比

| 指标维度 | 上季度表现 | 本季度目标 | 负责团队 | 备注说明 |
| --- | --- | --- | --- | --- |
| 留存率 | 42% | 58% | 增长组 | 含移动端稍后阅读回访 |
| 交付满意度 | 4.5 / 5 | 4.8 / 5 | 客户成功 | 定稿标识清晰可读 |

## 接口示例

\`\`\`ts
export const product = "verygist";
\`\`\`

## 安全校验

<script>window.__VERYGIST_XSS__ = true;</script>
`;

async function openPage(browser: Browser, lang = "en-US"): Promise<Page> {
  const page = await browser.newPage();
  await page.setExtraHTTPHeaders({ "accept-language": lang });
  return page;
}

describe.skipIf(!baseUrl)("verygist v1.0 end-to-end (M1–M3)", () => {
  let browser: Browser;
  let mdSlug = "";
  let mdEditToken = "";
  let mdVersion1 = "";
  let shareUrl = "";

  beforeAll(async () => {
    const puppeteer = await import("puppeteer-core");
    browser = await puppeteer.launch(launchOptions);
  }, 30_000);

  afterAll(async () => {
    await browser?.close();
  });

  it("M1: serves valid PWA manifest and renders Markdown natively at desktop and 375px mobile without XSS or overflow", async () => {
    // 1. PWA Manifest
    const manifestRes = await fetch(`${baseUrl}/manifest.webmanifest`);
    expect(manifestRes.status).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.short_name).toBe("verygist");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/me");

    // 2. Publish Markdown with metadata via multipart POST /api/sites
    const form = new FormData();
    form.set("mode", "file");
    form.set("file", new File([SAMPLE_MARKDOWN], "q4-review.md", { type: "text/markdown" }));
    form.set("source_agent", "Workbuddy");
    form.set("tags", JSON.stringify(["Q4", "复盘"]));
    form.set("official", "true");

    const createRes = await fetch(`${baseUrl}/api/sites`, { method: "POST", body: form });
    expect(createRes.status).toBe(200);
    const created = await createRes.json();
    expect(created.kind).toBe("document");
    expect(created.title).toBe("Q4 产品增长与客户交付复盘");
    mdSlug = created.slug;
    mdEditToken = created.editToken;
    mdVersion1 = created.versionId;

    // 3. Verify extracted text API indexes Markdown content
    const textRes = await fetch(`${baseUrl}/api/sites/${mdSlug}/text`, {
      headers: mdEditToken ? { "x-edit-token": mdEditToken } : {},
    });
    expect(textRes.status).toBe(200);
    const textPayload = await textRes.json();
    expect(textPayload.text).toContain("Q4 产品增长与客户交付复盘");
    expect(textPayload.text).toContain("留存率");

    // 4. Open /s/<slug> in Chrome (Desktop 1440px) and inspect sandboxed iframe + OG description
    // Note: /s/<slug> keeps a live SSE stream (/events) open, so use waitUntil: "load" rather than networkidle0.
    const page = await openPage(browser, "zh-CN");
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/s/${mdSlug}`, { waitUntil: "load", timeout: 30_000 });

    const metaDesc = await page.$eval('meta[name="description"]', (el) => el.getAttribute("content"));
    expect(metaDesc).toContain("非常吉思特的端到端测试摘要段落");

    // Wait for sandboxed preview iframe
    const frameHandle = await page.waitForSelector("iframe.fs-frame");
    const frame = await frameHandle!.contentFrame();
    expect(frame).not.toBeNull();
    await frame!.waitForSelector(".md-article h1");

    const desktopCheck = await frame!.evaluate(() => {
      const h1 = document.querySelector(".md-article h1")?.textContent ?? "";
      const tocLinks = document.querySelectorAll(".md-toc-desktop a").length;
      const tableWrap = Boolean(document.querySelector(".md-table-wrap table"));
      const xssRan = Boolean((window as unknown as Record<string, unknown>).__VERYGIST_XSS__);
      const themeBtn = document.getElementById("md-theme-toggle");
      const beforeTheme = document.documentElement.getAttribute("data-theme");
      themeBtn?.click();
      const afterTheme = document.documentElement.getAttribute("data-theme");
      return { h1, tocLinks, tableWrap, xssRan, beforeTheme, afterTheme };
    });
    expect(desktopCheck.h1).toContain("Q4 产品增长与客户交付复盘");
    expect(desktopCheck.tocLinks).toBeGreaterThanOrEqual(3);
    expect(desktopCheck.tableWrap).toBe(true);
    expect(desktopCheck.xssRan).toBe(false);
    expect(desktopCheck.afterTheme).toMatch(/^(light|dark)$/);
    expect(desktopCheck.afterTheme).not.toBe(desktopCheck.beforeTheme);

    // 5. Switch to 375px mobile viewport and verify zero horizontal overflow inside rendered Markdown
    await page.setViewport({ width: 375, height: 812 });
    await new Promise((r) => setTimeout(r, 250));
    const mobileCheck = await frame!.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      mobileTocVisible: getComputedStyle(document.querySelector(".md-toc-mobile")!).display !== "none",
      desktopTocHidden: getComputedStyle(document.querySelector(".md-toc-desktop")!).display === "none",
    }));
    expect(mobileCheck.scrollWidth).toBeLessThanOrEqual(mobileCheck.clientWidth + 1);
    expect(mobileCheck.mobileTocVisible).toBe(true);
    expect(mobileCheck.desktopTocHidden).toBe(true);
    await page.close();
  }, 45_000);

  it("M2: supports metadata PATCH, Read-It-Later filter bar on /me, and re-unread on new version", async () => {
    // 1. Update metadata via PATCH /api/sites/<slug>
    const patchRes = await fetch(`${baseUrl}/api/sites/${mdSlug}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        ...(mdEditToken ? { "x-edit-token": mdEditToken } : {}),
      },
      body: JSON.stringify({
        source_agent: "Codex Desktop",
        summary: "已通过 API 更新的交付摘要",
        tags: ["Q4", "客户交付"],
      }),
    });
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.sourceAgent).toBe("Codex Desktop");
    expect(patched.summary).toBe("已通过 API 更新的交付摘要");
    expect(patched.tags).toEqual(["Q4", "客户交付"]);

    // 2. Open /me in browser with anonymous edit token -> verify Read-It-Later filters + metadata pills
    const page = await openPage(browser, "zh-CN");
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`${baseUrl}/me`, { waitUntil: "networkidle0", timeout: 30_000 });
    // Seed browser's local editToken so anonymous /me discovers the created site
    await page.evaluate((slug, token) => {
      localStorage.setItem(`sites:editToken:${slug}`, token);
      localStorage.removeItem("verygist:read-watermarks:v1");
    }, mdSlug, mdEditToken);
    await page.reload({ waitUntil: "networkidle0", timeout: 30_000 });

    const meSnapshot = await page.evaluate((slug) => {
      const text = document.body.innerText;
      const row = document.querySelector(`[data-slug="${slug}"]`);
      return {
        hasReadFilterBar: Boolean(document.querySelector(".read-later-filters")),
        hasUnreadButton: text.includes("未读"),
        rowText: row?.textContent ?? "",
        hasUnreadDot: Boolean(row?.querySelector(".unread-dot")),
      };
    }, mdSlug);
    expect(meSnapshot.hasReadFilterBar).toBe(true);
    expect(meSnapshot.hasUnreadButton).toBe(true);
    expect(meSnapshot.rowText).toContain("Codex Desktop");
    expect(meSnapshot.rowText).toContain("#客户交付");
    expect(meSnapshot.hasUnreadDot).toBe(true);

    // 3. Visit /s/<slug> -> auto-marks read in localStorage; return to /me -> unread dot gone
    await page.goto(`${baseUrl}/s/${mdSlug}`, { waitUntil: "load", timeout: 30_000 });
    await page.waitForSelector("iframe.fs-frame");
    await new Promise((r) => setTimeout(r, 300));
    await page.goto(`${baseUrl}/me`, { waitUntil: "networkidle0", timeout: 30_000 });
    const afterRead = await page.evaluate((slug) => {
      const row = document.querySelector(`[data-slug="${slug}"]`);
      return { hasUnreadDot: Boolean(row?.querySelector(".unread-dot")) };
    }, mdSlug);
    expect(afterRead.hasUnreadDot).toBe(false);

    // 4. Publish v2 -> currentVersionId advances -> returns to Unread automatically on /me!
    const v2Form = new FormData();
    v2Form.set("mode", "file");
    v2Form.set("file", new File([`${SAMPLE_MARKDOWN}\n\n## v2 修订补充\n新增客户反馈落实情况。\n`], "q4-review.md", { type: "text/markdown" }));
    const v2Res = await fetch(`${baseUrl}/api/sites/${mdSlug}/versions`, {
      method: "POST",
      headers: mdEditToken ? { "x-edit-token": mdEditToken } : {},
      body: v2Form,
    });
    expect(v2Res.status).toBe(200);
    const v2 = await v2Res.json();
    expect(v2.versionId).not.toBe(mdVersion1);

    await page.reload({ waitUntil: "networkidle0", timeout: 30_000 });
    const afterV2 = await page.evaluate((slug) => {
      const row = document.querySelector(`[data-slug="${slug}"]`);
      return { hasUnreadDot: Boolean(row?.querySelector(".unread-dot")) };
    }, mdSlug);
    expect(afterV2.hasUnreadDot).toBe(true);
    await page.close();
  }, 45_000);

  it("M3: renders non-developer Desktop AI guide on /for-agents and Official badge on /v/[token] delivery page", async () => {
    // 1. /for-agents desktop + mobile check
    const guidePage = await openPage(browser, "zh-CN");
    await guidePage.setViewport({ width: 1280, height: 900 });
    await guidePage.goto(`${baseUrl}/for-agents`, { waitUntil: "networkidle0", timeout: 30_000 });
    const guideText = await guidePage.evaluate(() => document.body.innerText);
    expect(guideText).toContain("Workbuddy");
    expect(guideText).toContain("Codex");
    expect(guideText).toContain("直接网页上传");

    await guidePage.setViewport({ width: 375, height: 812 });
    await new Promise((r) => setTimeout(r, 200));
    const guideMobileOverflow = await guidePage.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
    );
    expect(guideMobileOverflow).toBe(true);
    await guidePage.close();

    // 2. Create public share link pinned to official v1 and open /v/<token>
    const shareRes = await fetch(`${baseUrl}/api/sites/${mdSlug}/shares`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(mdEditToken ? { "x-edit-token": mdEditToken } : {}),
      },
      body: JSON.stringify({ policy: "public", mode: "view", versionId: mdVersion1, label: "客户定稿" }),
    });
    expect(shareRes.status).toBe(201);
    const share = await shareRes.json();
    shareUrl = share.url;
    expect(shareUrl).toContain("/v/");

    const deliveryPage = await openPage(browser, "zh-CN");
    await deliveryPage.setViewport({ width: 375, height: 812 });
    await deliveryPage.goto(shareUrl.startsWith("http") ? shareUrl : `${baseUrl}${shareUrl}`, {
      waitUntil: "load",
      timeout: 30_000,
    });
    const deliveryCheck = await deliveryPage.evaluate(() => ({
      hasOfficialBadge: Boolean(document.querySelector(".official-delivery-badge")),
      officialText: document.querySelector(".official-delivery-badge")?.textContent ?? "",
      metaDesc: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
      noOverflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
    }));
    expect(deliveryCheck.hasOfficialBadge).toBe(true);
    expect(deliveryCheck.officialText).toContain("正式版");
    expect(deliveryCheck.metaDesc).toContain("非常吉思特的端到端测试摘要段落");
    expect(deliveryCheck.noOverflow).toBe(true);
    await deliveryPage.close();
  }, 45_000);
});
