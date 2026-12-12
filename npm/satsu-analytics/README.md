<p align="center">
  <img src="https://satsu.pro/logo.svg" alt="Satsu logo" width="96" />
</p>

# satsu-analytics

Cookieless, privacy-first web analytics for your app, set up with `npx satsu-analytics init`. A GDPR-friendly [Google Analytics alternative](https://satsu.pro/?utm_source=npm&utm_medium=readme&utm_campaign=intro) (and [Plausible alternative](https://satsu.pro/?utm_source=npm&utm_medium=readme&utm_campaign=plausible)) with components for React, Next.js, Vue/Nuxt, Astro, SvelteKit and Remix, plus an MCP server for Claude and Cursor.

```sh
npx satsu-analytics init
```

`init` signs you in, picks one of your sites or creates one, shows a diff and wires the component into your project, installs the package, checks for a test event and can add the Satsu MCP server to your coding agent. Other commands: `login`, `logout`, `types`, `mcp`.

No cookies, no browser storage, no persistent visitor IDs. Sessions are derived from a daily-rotating fingerprint that cannot be linked across days; raw IP addresses and user agents are never written to the analytics database and pass through our message queue only until they are processed, at most 24 hours.

## Next.js

```sh
npm install satsu-analytics
```

```tsx
import { Satsu } from "satsu-analytics/next";

<Satsu site="YOUR_SITE_ID" />; // or set NEXT_PUBLIC_SATSU_SITE
```

More in the [Next.js analytics guide](https://satsu.pro/docs?utm_source=npm&utm_medium=readme&utm_campaign=nextjs).

## React

```tsx
import { Satsu } from "satsu-analytics/react";

<Satsu site="YOUR_SITE_ID" />; // or set VITE_SATSU_SITE

// Measure only some paths, e.g. the marketing pages in front of an app:
<Satsu site="YOUR_SITE_ID" trackPaths="/,/pricing,/docs,/blog" />;
```

Keep pages such as secret links out of the browser entirely with `excludePaths` (prefixes on a `/` boundary, or `*` within one segment; Vue, Svelte, Astro and the Nuxt module option take the same array):

```tsx
<Satsu site="YOUR_SITE_ID" excludePaths={["/cancel", "/share/*"]} />;
```

It sets `data-exclude-paths` on the tracker, the same list as the dashboard's excluded paths setting. Without the prop, the dashboard list still applies on the server: those pageviews are dropped, but the browser still sends them. Set the prop too if your privacy text says "never sent". On localhost an excluded page sends no dev ping either.

More in the [React analytics guide](https://satsu.pro/docs?utm_source=npm&utm_medium=readme&utm_campaign=react).

## Plain / custom events

```ts
import { track } from "satsu-analytics";
track("signup", { plan: "pro" });
```

On localhost the tracker is not loaded; one dev ping is sent per page load. Without a framework, the [plain script tag](https://satsu.pro/docs?utm_source=npm&utm_medium=readme&utm_campaign=plain) works everywhere.

## MCP server

Ask Claude or Cursor about your traffic. `npx satsu-analytics mcp` runs the Satsu MCP server (stdio) for your coding agent; `init` can register it for you. See the [MCP setup](https://satsu.pro/docs?utm_source=npm&utm_medium=readme&utm_campaign=mcp).

## Badges

Show a live uptime, accessibility or security badge that links to its public verification page. Get the slug from the badge section of your monitor or site settings.

```tsx
import { SatsuBadge } from "satsu-analytics/react";

<SatsuBadge slug="YOUR_BADGE_SLUG" type="uptime" theme="dark" />;
```

Props: `slug`, `type` (`uptime`, `a11y` or `security`), `theme` (`light`, `dark`), `style` (`flat`, `flat-square`), `brand` (`false` hides the wordmark where your plan allows it) and `className`. For Vue, Svelte, Astro or plain HTML use the helpers, which have no DOM or framework dependency:

```ts
import { badgeUrl, badgeVerifyUrl } from "satsu-analytics";

const img = badgeUrl({ slug, type: "a11y" }); // https://satsu.pro/badge/<slug>.svg?type=a11y
const link = badgeVerifyUrl({ slug, type: "a11y" }); // https://satsu.pro/b/<slug>?type=a11y
```

Both accept `origin` to point at another host. Render the image at its fixed size: `uptime` 232, `a11y` 218, `security` 196 px wide, 22 px high.
