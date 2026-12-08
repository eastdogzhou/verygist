import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "puppeteer-core";

const base = process.env.VIEWER_E2E_URL?.replace(/\/$/, "");
const prompt = "#connect [data-agent-prompt]";

describe.skipIf(!base)("copy a verygist connection instruction", () => {
  let browser: Browser;

  beforeAll(async () => {
    const { default: puppeteer } = await import("puppeteer-core");
    browser = await puppeteer.launch({
      executablePath: process.env.E2E_CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      headless: true,
      args: process.env.CI ? ["--no-sandbox"] : [],
    });
  });

  afterAll(async () => { await browser?.close(); });

  it.each(["zh-CN", "en"])("copies the displayed instruction for each tool (%s)", async locale => {
    const context = await browser.createBrowserContext();
    try {
      await context.setPermission(new URL(base!).origin,
        { permission: { name: "clipboard-read" }, state: "granted" },
        { permission: { name: "clipboard-write" }, state: "granted" });
      const page = await context.newPage();
      await page.setViewport({ width: 390, height: 844 });
      await page.goto(`${base}/welcome?lang=${locale}`, { waitUntil: "networkidle2" });
      await page.click('main a[href="#connect"]');
      for (const agent of ["workbuddy", "codex"]) {
        await page.click(`#connect label:has(input[value="${agent}"])`);
        const displayed = await page.$eval(prompt, el => el.textContent!);
        if (agent === "workbuddy") {
          expect(displayed).toContain(`${base}/mcp`);
          expect(displayed).toContain("artifact_site_connection");
        } else {
          expect(displayed).toContain(`${base}/for-agents.md`);
          expect(displayed).toContain("SKILL.md");
          expect(displayed).toContain("/api/auth/me");
        }
        await page.click("#connect button");
        await page.waitForFunction(text => document.querySelector("#connect [role=status]")?.textContent?.includes(text),
          {}, locale === "en" ? "Copied" : "已复制");
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(displayed);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await context.close();
    }
  });

  it("selects the complete prompt for manual copying if the clipboard is unavailable", async () => {
    const page = await browser.newPage();
    try {
      await page.evaluateOnNewDocument(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
      await page.goto(`${base}/welcome?lang=en#connect`, { waitUntil: "networkidle2" });
      await page.click("#connect button");
      expect(await page.evaluate(() => getSelection()?.toString())).toBe(await page.$eval(prompt, el => el.textContent));
      expect(await page.$eval("#connect [role=status]", el => el.textContent)).toMatch(/manually/i);
    } finally {
      await page.close();
    }
  });

  it("serves an installable skill and challenges unauthenticated MCP connections", async () => {
    const [skill, mcp] = await Promise.all([
      fetch(`${base}/for-agents.md`),
      fetch(`${base}/mcp`, { method: "POST" }),
    ]);
    expect(skill.status).toBe(200);
    expect(skill.headers.get("content-type")).toContain("text/markdown");
    const source = await skill.text();
    expect(source).toMatch(/^---\nname: publish-to-verygist\n/);
    expect(source).toContain(base);
    expect(source).toContain("/api/auth/me");
    expect(mcp.status).toBe(401);
    expect(mcp.headers.get("www-authenticate")).toMatch(/^Bearer\b/);
  });
});
