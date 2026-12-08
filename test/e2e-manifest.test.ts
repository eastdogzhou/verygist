import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = (rel: string): string => fileURLToPath(new URL(`../${rel}`, import.meta.url));
const manifest = readFileSync(root("scripts/e2e-suites.sh"), "utf8");
const registered = new Set(manifest.match(/test\/[\w.-]+\.test\.ts/g) ?? []);
const CI_IMAGE_GATES = /\b(?:VIEWER|MY_SITES|SHARING|SHARE_EDUCATION|RBAC)_E2E_URL\b/;

describe("E2E CI manifest", () => {
  it("lists only test files that exist on disk", () => {
    expect(registered.size).toBeGreaterThan(0);
    const missing = [...registered].filter((file) => !existsSync(root(file)));
    expect(missing).toEqual([]);
  });

  it("includes every VIEWER/SHARING/RBAC E2E suite so new E2E tests are never orphaned from CI", () => {
    const testFiles = readdirSync(root("test"))
      .filter((name) => name.endsWith(".e2e.test.ts"))
      .map((name) => `test/${name}`);
    const orphaned = testFiles.filter((file) => {
      const source = readFileSync(root(file), "utf8");
      return CI_IMAGE_GATES.test(source) && !registered.has(file);
    });
    expect(orphaned).toEqual([]);
  });
});
