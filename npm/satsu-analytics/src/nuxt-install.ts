import { start } from "./dom";

/** Client-only plugin body: call with `useRuntimeConfig().public`. */
export function install(config: { satsuSite?: unknown; satsuDebug?: unknown; satsuExcludePaths?: unknown }): void {
  const site = typeof config.satsuSite === "string" && config.satsuSite ? config.satsuSite : undefined;
  const skip = Array.isArray(config.satsuExcludePaths)
    ? config.satsuExcludePaths.filter((p): p is string => typeof p === "string")
    : undefined;
  start(site, config.satsuDebug === true, undefined, skip);
}
