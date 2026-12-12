<script lang="ts">
  import { onMount } from "svelte";
  import { start } from "satsu-analytics/dom";

  /** Site ID; falls back to PUBLIC_SATSU_SITE. */
  export let site: string | undefined = undefined;
  /** Log instead of loading the tracker. */
  export let debug = false;
  /** Path prefixes or "*" globs the browser never reports. */
  export let excludePaths: string[] | undefined = undefined;

  onMount(() => start(site || import.meta.env.PUBLIC_SATSU_SITE, debug, undefined, excludePaths));
</script>
