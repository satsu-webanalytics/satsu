import type { SvelteComponent } from "svelte";
export default class Satsu extends SvelteComponent<{ site?: string; debug?: boolean; excludePaths?: string[] }> {}
