import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import LandingReport from "@/components/landing-report";

it("opens the first draft of the example with three accessible review stages", () => {
  const markup = renderToStaticMarkup(createElement(LandingReport));
  expect(markup).toContain("North Ridge trail journal");
  expect(markup.match(/type="radio"/g)).toHaveLength(3);
  expect(markup).toMatch(/checked=""[^>]*value="read"|value="read"[^>]*checked=""/);
  expect(markup).not.toContain("642 m at 3.4 km");
});
