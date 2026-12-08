import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { resolvePublicBase } from "@/lib/publish-skill";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = resolvePublicBase(await headers());
  const mount = new URL(base).pathname.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/welcome", "/explore", "/for-agents"].map(path => mount + path),
      disallow: [
        "/me",
        "/admin",
        "/notifications",
        "/tenants",
        "/activate",
        "/api/",
        "/oauth/",
      ].map(path => mount + path),
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
