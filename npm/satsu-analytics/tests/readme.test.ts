import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

describe("npm listing", () => {
  it("tags every satsu.pro link with utm_source=npm", () => {
    const links = readme.match(/https:\/\/satsu\.pro[^\s)"]*/g) ?? [];
    const outbound = links.filter((l) => !/\/(logo\.svg|badge\/|b\/)/.test(l) && !l.includes("<slug>"));
    expect(outbound.length).toBeGreaterThanOrEqual(4);
    for (const l of outbound) expect(l).toContain("utm_source=npm");
  });

  it("opens with the init command before the framework sections", () => {
    const i = readme.indexOf("npx satsu-analytics init");
    expect(i).toBeGreaterThan(-1);
    expect(i).toBeLessThan(readme.indexOf("## Next.js"));
    expect(readme.indexOf("## Next.js")).toBeLessThan(readme.indexOf("## MCP server"));
  });

  it("keeps keywords and description searchable", () => {
    for (const k of ["privacy analytics", "cookieless analytics", "gdpr analytics", "google analytics alternative",
      "plausible alternative", "next.js analytics", "react analytics", "mcp", "mcp server", "claude", "cursor"])
      expect(pkg.keywords).toContain(k);
    expect(pkg.description).toMatch(/cookieless/i);
    expect(pkg.description).toMatch(/MCP/);
  });
});
