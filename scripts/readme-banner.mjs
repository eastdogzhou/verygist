#!/usr/bin/env node
// Renders the verygist brand assets using headless Chrome (no network required):
//   - src/app/icon.png (512×512 app icon / favicon)
//   - public/brand/logo.png (410×136 @2x wordmark with transparent background)
//   - public/brand/verygist-social.png (2000×1000 OG / Twitter social card)
//   - docs/assets/verygist-banner.png (2000×1000 transparent light README banner)
//   - docs/assets/verygist-banner-dark.png (2000×1000 transparent dark README banner)
//
// Usage:
//   node scripts/readme-banner.mjs
//   E2E_CHROME=/path/to/chrome node scripts/readme-banner.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chromePath = process.env.E2E_CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const iconSvg = readFileSync(path.join(root, "docs/assets/brand/icon.svg"), "utf8");

const themedMark = (ink, accent) =>
  iconSvg.replaceAll("#171a17", ink).replaceAll("#557341", accent);

const copy = {
  tagline: "Read your AI reports on your phone.<br>Pick up the next draft with any connected AI.",
  sub: ["Reports", "Dashboards", "Prototypes"],
};

const fontStack = "Inter, -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', 'Helvetica Neue', sans-serif";

const iconHtml = () => `<!doctype html><meta charset="utf-8"><style>
  html, body { margin: 0; width: 512px; height: 512px; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  svg { width: 416px; height: 416px; display: block; }
</style>${themedMark("#171a17", "#557341")}`;

const logoHtml = () => `<!doctype html><meta charset="utf-8"><style>
  html, body { margin: 0; width: 820px; height: 272px; background: transparent; display: flex; align-items: center; justify-content: flex-start; overflow: hidden; font-family: ${fontStack}; }
  .lockup { display: flex; align-items: center; gap: 32px; padding-left: 12px; }
  .lockup svg { width: 176px; height: 176px; display: block; flex: none; }
  .name { font-size: 136px; font-weight: 700; letter-spacing: -0.04em; color: #171a17; line-height: 1; margin-top: -8px; }
</style><div class="lockup">${themedMark("#171a17", "#557341")}<div class="name">verygist</div></div>`;

const bannerHtml = (t) => `<!doctype html><meta charset="utf-8"><style>
  html, body { margin: 0; background: ${t.bg}; }
  .card { position: relative; width: 1000px; height: 500px; box-sizing: border-box; overflow: hidden;
    background: ${t.bg}; font-family: ${fontStack}; }
  .card > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .stack { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .lockup { display: flex; align-items: center; gap: 24px; margin-top: -8px; }
  .lockup svg { height: 84px; width: 84px; display: block; }
  .name { font-size: 88px; font-weight: 700; letter-spacing: -0.04em; color: ${t.ink}; line-height: 1; margin-top: -4px; }
  .tag { margin-top: 32px; font-size: 27px; font-weight: 600; letter-spacing: -0.012em; color: ${t.tag}; line-height: 1.28; text-align: center; max-width: 900px; }
  .rule { width: 68px; height: 3px; border-radius: 2px; background: ${t.rule}; margin: 28px 0 22px; }
  .sub { font-size: 21px; font-weight: 500; letter-spacing: 0.005em; color: ${t.sub}; line-height: 1; }
  .sub span { padding: 0 12px; opacity: .55; }
</style>
<div class="card">
  <svg viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="edgeFade" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="white" stop-opacity="${t.fadeEdges ? 0 : 1}"/>
        <stop offset="14%" stop-color="white" stop-opacity="1"/>
        <stop offset="86%" stop-color="white" stop-opacity="1"/>
        <stop offset="100%" stop-color="white" stop-opacity="${t.fadeEdges ? 0 : 1}"/>
      </linearGradient>
      <mask id="waveMask"><rect x="0" y="0" width="1000" height="500" fill="url(#edgeFade)"/></mask>
    </defs>
    <g mask="url(#waveMask)">
      <path d="M-20 400 C 140 330, 260 470, 430 430 S 700 560, 1020 470 L 1020 520 L -20 520 Z" fill="${t.wave}" fill-opacity="${t.wave1}"/>
      <path d="M-20 450 C 160 390, 300 520, 480 470 S 780 560, 1020 500 L 1020 520 L -20 520 Z" fill="${t.wave}" fill-opacity="${t.wave2}"/>
      <path d="M-20 360 C 120 300, 220 420, 380 392" fill="none" stroke="${t.rule}" stroke-opacity="0.35" stroke-width="1.5"/>
    </g>
  </svg>
  <div class="stack">
    <div class="lockup">${themedMark(t.ink, t.accent)}<div class="name">verygist</div></div>
    <div class="tag">${copy.tagline}</div>
    <div class="rule"></div>
    <div class="sub">${copy.sub.join("<span>·</span>")}</div>
  </div>
</div>`;

const jobs = [
  { out: "src/app/icon.png", width: 512, height: 512, scale: 1, transparent: false, html: iconHtml() },
  { out: "public/brand/logo.png", width: 820, height: 272, scale: 1, transparent: true, resize: [410, 136], html: logoHtml() },
  {
    out: "public/brand/verygist-social.png",
    width: 1000, height: 500, scale: 2, transparent: false,
    html: bannerHtml({
      bg: "#fafaf7", ink: "#171a17", accent: "#557341", tag: "#2f342f", sub: "#626862",
      rule: "#557341", wave: "#e4edc8", wave1: 0.9, wave2: 0.55, fadeEdges: false,
    }),
  },
  {
    out: "docs/assets/verygist-banner.png",
    width: 1000, height: 500, scale: 2, transparent: true,
    html: bannerHtml({
      bg: "transparent", ink: "#171a17", accent: "#557341", tag: "#2f342f", sub: "#626862",
      rule: "#557341", wave: "#e4edc8", wave1: 0.9, wave2: 0.55, fadeEdges: true,
    }),
  },
  {
    out: "docs/assets/verygist-banner-dark.png",
    width: 1000, height: 500, scale: 2, transparent: true,
    html: bannerHtml({
      bg: "transparent", ink: "#f4f6f1", accent: "#8fb46f", tag: "#d5dad1", sub: "#9ba398",
      rule: "#8fb46f", wave: "#557341", wave1: 0.28, wave2: 0.16, fadeEdges: true,
    }),
  },
];

const dir = mkdtempSync(path.join("/tmp", "verygist-brand-"));
const profileDir = path.join(dir, "chrome-profile");
try {
  for (const job of jobs) {
    const htmlPath = path.join(dir, `${path.basename(job.out)}.html`);
    const outPath = path.join(root, job.out);
    writeFileSync(htmlPath, job.html);
    const args = [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      `--user-data-dir=${profileDir}`,
      "--hide-scrollbars",
      "--font-render-hinting=none",
      `--force-device-scale-factor=${job.scale}`,
      `--window-size=${job.width},${job.height}`,
      ...(job.transparent ? ["--default-background-color=00000000"] : []),
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ];
    execFileSync(chromePath, args, { stdio: "pipe" });
    if (job.resize && process.platform === "darwin") {
      execFileSync("sips", ["-z", String(job.resize[1]), String(job.resize[0]), outPath], { stdio: "pipe" });
    }
    console.log(`wrote ${job.out}`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
