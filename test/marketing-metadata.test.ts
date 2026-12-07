import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingMetadata } from "@/lib/marketing-metadata";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

const requestHeaders = vi.hoisted(() => ({ current: new Headers({ host: "localhost:4300" }) }));
vi.mock("next/headers", () => ({ headers: async () => requestHeaders.current }));

afterEach(() => {
  delete process.env.ARTIFACT_PUBLIC_URL;
  requestHeaders.current = new Headers({ host: "localhost:4300" });
});

describe("marketing metadata", () => {
  it("keeps the landing page and its social card inside the deployment mount", () => {
    const metadata = marketingMetadata({
      base: "https://example.net/tools/verygist",
      path: "/welcome",
      locale: "zh-CN",
      title: "verygist",
      description: "Project library",
    });
    expect(metadata.alternates?.canonical).toBe("https://example.net/tools/verygist/welcome");
    expect(metadata.openGraph?.images).toEqual(expect.arrayContaining([
      expect.objectContaining({ url: "https://example.net/tools/verygist/brand/verygist-social.png" }),
    ]));
  });

  it("builds complete absolute Open Graph and Twitter cards", () => {
    const metadata = marketingMetadata({
      base: "https://artifacts.example.net",
      path: "/explore",
      locale: "zh-CN",
      title: "发现作品",
      description: "公开作品",
    });

    expect(metadata.openGraph).toMatchObject({
      type: "website",
      siteName: "verygist",
      title: "发现作品",
      description: "公开作品",
      url: "https://artifacts.example.net/explore",
      locale: "zh_CN",
      images: [{ url: "https://artifacts.example.net/brand/verygist-social.png" }],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "发现作品",
      description: "公开作品",
      images: ["https://artifacts.example.net/brand/verygist-social.png"],
    });
  });
});

describe("crawler routes", () => {
  it("uses the configured public origin and excludes private application routes", async () => {
    process.env.ARTIFACT_PUBLIC_URL = "https://artifacts.example.net/";
    const result = await robots();
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;

    expect(result.sitemap).toBe("https://artifacts.example.net/sitemap.xml");
    expect(rules.allow).toEqual(["/", "/welcome", "/explore", "/for-agents"]);
    expect(rules.disallow).toEqual(expect.arrayContaining(["/me", "/admin", "/api/", "/oauth/"]));
    expect(rules.disallow).not.toEqual(expect.arrayContaining(["/s/", "/v/"]));
    expect((await sitemap()).map((entry) => entry.url)).toEqual([
      "https://artifacts.example.net/",
      "https://artifacts.example.net/welcome",
      "https://artifacts.example.net/explore",
      "https://artifacts.example.net/for-agents",
    ]);
  });

  it("keeps crawler rules and the landing entry inside a mounted instance", async () => {
    process.env.ARTIFACT_PUBLIC_URL = "https://example.net/tools/verygist";
    const { rules } = await robots();
    const rule = Array.isArray(rules) ? rules[0] : rules;
    expect(rule.allow).toContain("/tools/verygist/welcome");
    expect(rule.disallow).toContain("/tools/verygist/me");
    expect((await sitemap()).map(entry => entry.url)).toContain("https://example.net/tools/verygist/welcome");
  });

  it("uses the request origin for an unconfigured self-hosted instance", async () => {
    requestHeaders.current = new Headers({ host: "artifacts.internal:8443", "x-forwarded-proto": "https" });
    expect((await robots()).sitemap).toBe("https://artifacts.internal:8443/sitemap.xml");
    expect((await sitemap())[0].url).toBe("https://artifacts.internal:8443/");
  });
});
