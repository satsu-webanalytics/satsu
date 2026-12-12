import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// server.json is the entry in the official MCP registry (#1349). It is checked
// against the registry's own schema, vendored verbatim from
// https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json,
// so the constraints below come from that file, not from memory. A full JSON
// Schema validator would be a new dependency; these are the rules a publish
// actually trips over.
const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const server = read("../server.json");
const pkg = read("../package.json");
const schema = read("../schemas/mcp-server.schema.2025-12-11.json");
const defs = schema.definitions;
const detail = defs.ServerDetail;

describe("MCP registry entry", () => {
  it("points at the vendored schema version", () => {
    expect(server.$schema).toBe(schema.$id);
  });

  it("has every required top-level field", () => {
    for (const k of detail.required) expect(server[k], k).toBeDefined();
    for (const k of Object.keys(server)) expect(Object.keys(detail.properties), k).toContain(k);
  });

  it("uses a name the registry accepts and matches mcpName", () => {
    const rule = detail.properties.name;
    expect(server.name).toMatch(new RegExp(rule.pattern));
    expect(server.name.length).toBeGreaterThanOrEqual(rule.minLength);
    expect(server.name.length).toBeLessThanOrEqual(rule.maxLength);
    expect(pkg.mcpName).toBe(server.name);
  });

  it("keeps the description within the registry limit", () => {
    const rule = detail.properties.description;
    expect(server.description.length).toBeGreaterThanOrEqual(rule.minLength);
    expect(server.description.length).toBeLessThanOrEqual(rule.maxLength);
  });

  it("describes the npm package that is published", () => {
    expect(server.version).toBe(pkg.version);
    const [p] = server.packages;
    for (const k of defs.Package.required) expect(p[k], k).toBeDefined();
    for (const k of Object.keys(p)) expect(Object.keys(defs.Package.properties), k).toContain(k);
    expect(p).toMatchObject({ registryType: "npm", identifier: pkg.name, version: pkg.version, transport: { type: "stdio" } });
    expect(p.packageArguments).toEqual([{ type: "positional", value: "mcp" }]);
  });

  it("has a repository the schema accepts", () => {
    for (const k of defs.Repository.required) expect(server.repository[k], k).toBeDefined();
  });
});
