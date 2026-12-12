import { defineComponent, onMounted, type PropType } from "vue";
import { start, viteSite } from "./dom";

/** Vue 3: renders nothing; the tracker is injected once after mount. */
export const Satsu = defineComponent({
  name: "Satsu",
  props: {
    /** Site ID; falls back to VITE_SATSU_SITE. */
    site: { type: String, default: undefined },
    /** Log instead of loading the tracker. */
    debug: { type: Boolean, default: false },
    /** Path prefixes or "*" globs the browser never reports. */
    excludePaths: { type: Array as PropType<string[]>, default: undefined },
  },
  setup(props) {
    onMounted(() => start(props.site || viteSite(), props.debug, undefined, props.excludePaths));
    return () => null;
  },
});
