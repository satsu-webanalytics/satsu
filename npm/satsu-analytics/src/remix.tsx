import { useEffect } from "react";
import { start, viteSite } from "./dom";
import type { SatsuProps } from "./react";

/** React Router / Remix (Vite): render once in root.tsx. */
export function Satsu({ site, debug, trackPaths, excludePaths }: SatsuProps): null {
  const id = site || viteSite();
  const skip = excludePaths?.join(",");
  useEffect(() => start(id, debug, trackPaths, skip ? skip.split(",") : undefined), [id, debug, trackPaths, skip]);
  return null;
}
