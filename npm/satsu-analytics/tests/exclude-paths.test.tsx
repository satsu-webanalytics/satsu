// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next/script", () => ({
  default: (p: Record<string, unknown>) => createElement("script", { ...p, strategy: undefined, onLoad: undefined }),
}));

const SRC = "https://track.satsu.pro/tracker.js";
const at = (hostname: string, pathname = "/") =>
  vi.stubGlobal("location", { hostname, pathname, origin: `http://${hostname}`, href: `http://${hostname}${pathname}` });
const tag = () => document.querySelector(`script[src="${SRC}"]`) as HTMLScriptElement | null;

let beacon: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.resetModules();
  beacon = vi.fn(() => true);
  vi.stubGlobal("navigator", { sendBeacon: beacon });
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

describe("isExcluded", () => {
  it("follows the tracker rule: / boundary, * within a segment, / only the root", async () => {
    const { isExcluded } = await import("../src/core");
    expect(isExcluded(["/cancel"], "/cancel/abc")).toBe(true);
    expect(isExcluded(["/cancel/"], "/cancel")).toBe(true);
    expect(isExcluded(["/cancel"], "/cancellation")).toBe(false);
    expect(isExcluded(["/share/*"], "/share/abc/x")).toBe(true);
    expect(isExcluded(["/"], "/")).toBe(true);
    expect(isExcluded(["/"], "/pricing")).toBe(false);
    expect(isExcluded(undefined, "/x")).toBe(false);
  });
});

describe("excludePaths → data-exclude-paths", () => {
  it("next entry sets the attribute and omits it by default", async () => {
    at("example.com");
    const { Satsu } = await import("../src/next");
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    await act(async () => root.render(createElement(Satsu, { site: "s1", excludePaths: ["/cancel", "/share/*"] })));
    expect(tag()?.getAttribute("data-exclude-paths")).toBe("/cancel,/share/*");
    await act(async () => root.render(createElement(Satsu, { site: "s1" })));
    expect(tag()?.hasAttribute("data-exclude-paths")).toBe(false);
  });

  it("react entry sets the attribute", async () => {
    at("example.com");
    const { Satsu } = await import("../src/react");
    const root = createRoot(document.createElement("div"));
    act(() => root.render(createElement(Satsu, { site: "s1", excludePaths: ["/cancel"] })));
    expect(tag()?.dataset.excludePaths).toBe("/cancel");
  });

  it("plain start() sets the attribute", async () => {
    at("example.com");
    const { start } = await import("../src/dom");
    start("s1", false, undefined, ["/a", "/b/*"]);
    expect(tag()?.dataset.excludePaths).toBe("/a,/b/*");
  });
});

describe("excluded page sends nothing", () => {
  it("no dev ping on localhost", async () => {
    at("localhost", "/cancel/tok");
    const { start } = await import("../src/dom");
    start("s1", false, undefined, ["/cancel"]);
    expect(beacon).not.toHaveBeenCalled();
    expect(tag()).toBeNull();
  });

  it("dev ping still goes out elsewhere", async () => {
    at("localhost", "/pricing");
    const { start } = await import("../src/dom");
    start("s1", false, undefined, ["/cancel"]);
    expect(beacon).toHaveBeenCalledTimes(1);
  });
});
