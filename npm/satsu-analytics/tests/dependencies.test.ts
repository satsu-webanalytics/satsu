import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The browser entries must cost a customer app nothing but themselves (#1338):
// the CLI and MCP server bundle their libraries into dist, so the published
// package has no production dependencies. tsup bundles devDependencies and
// leaves dependencies external, so a dependency added here would ship again.
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies: Record<string, string>;
};

describe("published dependencies", () => {
  it("has no production dependencies", () => {
    expect(pkg.dependencies ?? {}).toEqual({});
  });

  it("bundles the CLI and MCP libraries from devDependencies", () => {
    for (const name of ["@clack/prompts", "@modelcontextprotocol/sdk", "zod"]) {
      expect(pkg.devDependencies[name], name).toBeDefined();
    }
  });
});
