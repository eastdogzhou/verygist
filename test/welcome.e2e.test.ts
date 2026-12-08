import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "puppeteer-core";

const base = process.env.VIEWER_E2E_URL;

describe.skipIf(!base)("public product tour", () => {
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

  it.each([
    { width: 1471, height: 780, locale: "zh-CN" },
    { width: 1366, height: 768, locale: "zh-CN" },
    { width: 1280, height: 720, locale: "zh-CN" },
    { width: 375, height: 812, locale: "zh-CN" },
    { width: 390, height: 667, locale: "zh-CN" },
    { width: 390, height: 667, locale: "en" },
  ])("keeps the sample and its stage controls in view at $width × $height ($locale)", async ({ width, height, locale }) => {
    const page = await browser.newPage();
    try {
      await page.setViewport({ width, height });
      await page.emulateMediaFeatures([
        { name: "prefers-reduced-motion", value: width === 1471 ? "no-preference" : "reduce" },
      ]);
      await page.goto(`${base}/welcome?lang=${locale}`, { waitUntil: "networkidle2" });
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.click('main a[href="#report"]');
      await page.waitForFunction(() => {
        const report = document.querySelector("#report")!;
        return location.hash === "#report"
          && Math.abs(report.getBoundingClientRect().top - parseFloat(getComputedStyle(report).scrollMarginTop)) < 1;
      });

      const position = () => page.$eval("#report", section => ({
        title: section.querySelector("h2")!.getBoundingClientRect().top,
        controls: [...section.querySelectorAll("label")].map(label => label.getBoundingClientRect().top),
        top: section.querySelector("article")!.getBoundingClientRect().top,
        bottom: section.querySelector("article")!.getBoundingClientRect().bottom,
      }));
      const draft = await position();
      expect(draft.title).toBeGreaterThanOrEqual(0);
      expect(draft.bottom).toBeLessThanOrEqual(height - 8);

      for (const stage of ["review", "deliver", "read"]) {
        await page.click(`#report label:has(input[value="${stage}"])`);
        await page.waitForFunction(value => {
          const article = document.querySelector("#report article")!;
          const selected = document.querySelector<HTMLInputElement>("#report input:checked");
          return selected?.value === value
            && Boolean(article.querySelector("blockquote")?.checkVisibility({ visibilityProperty: true })) === (value === "review")
            && article.querySelector("header")!.textContent.includes("v2") === (value === "deliver");
        }, {}, stage);
        const current = await position();
        expect(current.controls).toEqual(draft.controls);
        expect(current.top).toEqual(draft.top);
        expect(current.bottom).toEqual(draft.bottom);
        expect(current.bottom).toBeLessThanOrEqual(height - 8);
      }
    } finally {
      await page.close();
    }
  });

  it.each(["zh-CN", "en"])("opens the journal and the planned online edition without signing in (%s)", async locale => {
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 375, height: 812 });
      const response = await page.goto(`${base}/welcome?lang=${locale}`, { waitUntil: "networkidle2" });
      expect(response?.status()).toBe(200);
      expect(await page.$eval("html", el => el.lang)).toBe(locale);
      await page.click('main a[href="#report"]');
      await page.click('#report label:has(input[value="deliver"])');
      await page.waitForFunction(() => document.querySelector("#report article")?.textContent?.includes("642"));
      await page.click('a[href="#review-note"]');
      await page.waitForFunction(() => document.querySelector<HTMLInputElement>('input[value="review"]')?.checked);
      await page.reload({ waitUntil: "networkidle2" });
      await page.waitForFunction(() => document.querySelector<HTMLInputElement>('input[value="review"]')?.checked);
      expect(await page.$eval("#hosting", el => el.textContent)).toContain(locale === "en" ? "storage" : "存储");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await page.close();
    }
  });
});
