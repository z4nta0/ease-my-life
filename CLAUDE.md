# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Ease My Life: "pick what to do today, without deciding." A local-first PWA
(React + Vite, deployed on Netlify at https://easemylife.app/). Users define
"pickers" (weighted pools of items: chores, meals, etc.) that get chosen from
on a schedule; the app builds a short daily list. All data lives on-device
(IndexedDB, with a localStorage fallback/mirror), and the app needs no account.
An optional one-time purchase syncs the state across devices through Firebase
and two Netlify Functions (see "Paid sync" below), the only server-side parts.
It's also a portfolio piece by techgeek.dev, linked from https://techgeek.dev.

## Commands

```
npm run dev       # vite dev server (PWA service worker also active via devOptions)
npm run build     # type check (tsc -b), then production build to dist/
npm run lint      # eslint across the whole repo
npm run preview   # serve the production build locally
npm run test      # every Playwright suite (see "Test suites" below)
npm run typecheck # tsc -b across the app, design, node, and test tsconfigs
```

TypeScript is being adopted (decided 2026-10-05, on the `integrate-typescript`
branch). `tsconfig.json` only references `tsconfig.app.json` (everything in
`src/`, browser and JSX), `tsconfig.design.json` (the `design/` render
scripts, with Node's types and the DOM types their in-page code needs), and
`tsconfig.node.json` (`vite.config`, `eslint.config`, `netlify/`, and
`scripts/`, with Node's types and ES2023 alone), plus `tsconfig.test.json`
for `tests/`. All run with `strict`
on (since 2026-10-05). Where the code guarantees something TypeScript can't
see, it says so with a `!` or `as` and a merged `Non-Null Note` or `Type
Assertion Note` comment; checks that don't narrow go through
`utils/guard.ts`. `build` runs `tsc -b` first, so a type error fails the
build and blocks a deploy. `public/boot-splash.js` and `public/sw-notify.js` stay
JavaScript, since the browser and service worker load them by fixed URL
outside the build. ESLint is installed and configured
(`eslint.config.ts`, loaded through `jiti`, reading every file through
`typescript-eslint`'s parser, with `typescript-eslint`'s recommended rules
for every file (`no-unused-vars` letting a binding beside a rest element go
unread, and `prefer-const` only flagging a destructuring whose every binding
could be `const`), `eslint-plugin-react-hooks`' recommended rules for
`.tsx` files and the `.ts` files under `src/` (custom hooks without JSX,
while tests stay out), minus its four React Compiler readiness
rules, plus `react/jsx-no-undef` for everything under `src/`, which catches
a component reference a rename missed. ESLint's own `no-undef` is off, as
`typescript-eslint` recommends: `tsc` already reports every undefined name,
and `no-undef` can't see TypeScript's type-only names. The one deliberate
`any` is `RawSavTyp` in `core/data-model.ts`, which types a save that
`migStaFun` hasn't migrated yet. Its
`files` globs avoid `{a,b}` braces, since the `brace-expansion` override in
`package.json` breaks ESLint's brace matching). `npm run lint` checks the
whole repo, but nothing runs it automatically, so ESLint doesn't gate a
deploy the way `tsc` does. Verify changes by running `npm run dev` and exercising
the app in a browser, and run the test suites below before merging a big
branch.

### Test suites

Added 2026-10-06. Ten Playwright suites live in `tests/`, one project each
in `tests/playwright.config.ts` (every suite that drives a page one per
engine, while the simulation runs in Chromium and the rules and sync suites
run once), which starts its own dev server on port 5190 and
a production build under `vite preview` on 5191 (never the usual 5173),
plus, when the Firebase Emulator is running, an emulator build under
`vite preview` on 5192, and stops them afterwards. Every page runs in Chicago
time with service workers blocked, and results, screenshots, and simulation
traces go to `tests/output/` (git-ignored); `npx playwright show-report
tests/output/report` opens the HTML report.
- `npm run test:simulation`: loads the real-data backup plus a few "Sim"
  pickers and reminders (`tests/support/scenario.ts`), fakes the clock, and
  runs about 53 days (Oct 5 to Nov 8, 2026, and Dec 27, 2026 to Jan 13,
  2027), checking every generated list, check-off, undo, reminder, skip,
  re-roll, and streak against an independent copy of the rules (the
  `check-*.ts`, `schedule.ts`, and `holidays.ts` beside it), then the Stats
  tab and each probability conditional's odds. About 30 minutes. Scheduling
  draws in `src/core/` and `src/state/` are seeded, so the same seed repeats
  the same picks: `EML_SIM_BASELINE=<path to an earlier trace.json>`
  compares a run against an earlier one (e.g. from `main`) and reports every
  day that differs. `EML_SIM_SEED` and `EML_SIM_SEGMENTS` override the seed
  and days. It runs in Chromium only, since it checks the scheduling rules
  the app computes rather than how a page renders (decided 2026-11-18).
- `npm run test:account`: two browser contexts act as two devices on one
  paid account in the Firebase Emulator, which it starts and stops around
  the suite, in Chromium, Firefox, and WebKit: the first signs in with an
  emailed link (read back from the emulator) and uploads the real backup,
  the second, a fresh install, adopts it, and a holiday added on the second
  syncs back to the first. It also buys sync with the checkout stubbed,
  signs out (the session has to stay gone after a reload, with no token in
  local storage while signed in), resets a device with its cloud copy, takes
  the returning-user option, and
  scans the signed-in Account screens (unpaid, synced, the first-sync choice,
  and the reset confirm) with axe and a 320px reflow check, which the main
  accessibility suite can't reach, and loads them, with the link-sent state,
  from the emulator build under `public/_headers`' policy (the emulator's
  addresses added for that check only) with no policy violation. `npm test` runs every suite, payments
  included, inside the emulator.
- `npm run test:payments`: checks the checkout and webhook functions in
  Node's own test runner (Playwright's loader can't load `firebase-admin`)
  against the auth emulator: only a signed, fresh `order.paid` for the sync
  product sets the paid claim, an untagged order is matched by email, only a
  full refund clears it, and the checkout refuses a missing or unverified
  sign-in and sends Polar the account's tags. A few seconds.
- `npm run test:accessibility`: the pre-commit accessibility scan, in
  Chromium, Firefox, and WebKit. Every tab at 375 and 1,280px, help mode,
  the Privacy panel, and the welcome modal (`tests/support/states.ts`) get
  an axe-core scan (WCAG 2.2 AA plus best practices, zero violations) and
  scripted checks axe can't make: every link and button named without a
  decorative glyph, a Tab walk (order, nothing off screen or covered, a
  visible focus ring, no trap), no sideways scroll at 320px, and no motion
  under reduced motion. Anything axe can't decide is printed as needing
  review. The standalone legal pages get their own spec
  (`legal-pages.spec.ts`). About 10 minutes.
- `npm run test:interaction`: drives every tab's controls and editors on
  real data, checking each change in IndexedDB and that its animation fired,
  and checks that a launch with a hung or slow IndexedDB loses nothing, in
  Chromium, Firefox, and WebKit.
- `npm run test:onboarding`: runs the whole onboarding from an empty install
  (Welcome, every checklist launcher, Generate, every App Features tour, and
  Replay) at 375px and 1280px, in Chromium, Firefox, and WebKit.
- `npm run test:responsive`: measures every tab at 375 to 1280px for
  sideways scrolling, off-screen or spilling content, and overlapping
  controls (a control laid absolutely over its sibling, such as the custom
  theme's name, is placed there by design), saving a screenshot of each, and
  checks the overlaps alone at 320px, in Chromium, Firefox, and WebKit.
- `npm run test:rules`: checks `firestore.rules` in the Firebase Emulator,
  which it starts and stops around the suite (it needs Java 21): a paid,
  verified owner reads and writes its own copy one revision at a time, and
  every other account, field, or revision is refused. A few seconds.
- `npm run test:security`: checks `public/_headers`' policy (only 'self',
  'none', and the named Firebase and reCAPTCHA addresses, no `data:`, and
  inline code for styles alone), the hardening headers, the legal pages'
  rewrites and the `/.well-known/` 404 rule ahead of the catch-all, the built
  service worker's navigation denylist (which sends `/.well-known/` addresses
  and text and XML files to the network), the build for secrets (the Firebase
  web config's API key and the reCAPTCHA site key are allowed, since both are
  meant for the browser), and `npm audit` of the shipped dependencies, those
  file checks in Chromium only. In all three engines, every accessibility
  state and both legal pages load from the preview build under the headers
  with no policy violation and every new tab link closed off, an unknown
  address gives way to the root, markup typed into a picker, reminder, or
  holiday name shows as text, and local storage holds only the keys under
  "Where data lives" and no secret. Data access is checked by `test:rules`,
  the webhook's signatures by `test:payments`, and sign-out and the Account
  screens' policy by `test:account`.
  The backend has no rate limits of its own to check.
- `npm run test:seo`: in all three engines, the raw `/`, `/privacy`, and
  `/terms` from the preview build each have one title and one description of
  their own (120 to 125 characters), one canonical address, the author, and no
  `noindex`; every app state keeps that one description; the home page carries
  every link preview tag with absolute addresses and served icons; the preview
  image is a 1,200x630 PNG under 300 KB; the JSON-LD's sync offer matches
  `SYN_PRI_STR`; the sitemap lists exactly the three pages, and robots.txt
  lets every crawler in and names the sitemap; and llms.txt opens with its
  title and summary lines and links exactly those pages.
- `npm run test:sync`: checks the sync engine in Node, with no browser,
  against an in-memory cloud copy (`tests/support/fake-backend.ts`): the
  real backup splits into documents under Firestore's size limit and joins
  back whole, a sync uploads only changed documents, a first sync adopts the
  account's data, two devices' changes merge, and lost upload races retry. A
  few seconds.

The real-data backup is personal and never enters the repo: the suites read
`EML_TEST_FIXTURE`, or the newest `.json` export in an
`ease-my-life-testdata` folder beside the repo. Every suite fails on any page
or console error.

`__APP_VERSION__` is injected at build time from `package.json`'s `version`
field (see `vite.config.ts`) and surfaces in Settings → About and in the
support form's diagnostic field.

### Release convention

Releases bump `package.json`'s `version` and land as **two** commits, e.g.:
```
0.9.14 update to fix incorrect site usage data in Settings tab
Release version 0.9.14 to fix incorrect site usage data in Settings tab
```
Follow this pattern (bump commit, then a "Release version X.Y.Z ..." commit)
if asked to cut a release.

## Architecture

### No router, no build-time code splitting of routes

`src/main.tsx` awaits `STG_NAM_OBJ.iniStoFun()`, which gives up on a slow
IndexedDB by itself (see Storage below), then mounts `<AppRooCom />` (`src/app.tsx`). `AppRooCom` owns a single
active-tab-id in React state and renders one of five tabs directly; there's
no react-router. Each tab lives in its own folder under `src/tabs/`
(`today/`, `pickers/`, `stats/`, `data/`, `settings/`): a main
`tab-*.tsx` component plus the sub-component files only that tab uses. Every
tab gets the shared state/actions passed down as props. The host serves the
app at every path, so `main.tsx` first replaces any address but the root with
the root (keeping its query and hash), and a mistyped address never stays in
the address bar (decided 2026-10-26).

The app's main content, for the skip link, is the open tab: the `<main>`
scroller past the tab bar, which carries `id='main'` and `tabIndex={ -1 }`.
The skip link is `AppRooCom`'s first child, and `tests/accessibility/
skip-link.spec.ts` checks it on every tab in all three engines (added
2026-10-26).

### State: one big object, one hook, no context/redux

`src/state/store.ts`'s `useAppStaFun()` hook is the entire state layer: a
single `useState` holding the whole app state object, plus a
`React.useMemo`'d `actions` object of state-transition functions
(`togDonFun`, `addPicFun`, `skiEntFun`, `resConFun`, ...). `AppRooCom` calls
`useAppStaFun()` once and passes the state/actions pair down to every tab as
props; there is no context provider and no global store singleton reachable
from arbitrary files. Persistence is debounced via `requestIdleCallback` and
flushed synchronously on `pagehide`/tab-hide so nothing is lost. The store's
own helpers live beside it in `src/state/` (`ids.ts`, `pick-log.ts`,
`pending-mutations.ts`, `migrate.ts`).

`migStaFun(s)` in `src/state/migrate.ts` is the schema-evolution point:
every persisted state passes through it on load (and on import), and it
backfills missing fields for old saves one `if` block at a time. When adding
a new persisted field, add a backfill there rather than assuming fresh
shape.

### Storage: IndexedDB primary, localStorage fallback + warm mirror

`src/state/storage.ts` is a separate concern from `store.ts`: it's the
actual persistence engine (`STG_NAM_OBJ.iniStoFun/savStaFun/fluSynFun/
wipDatFun/staRepFun/...`). Highlights worth knowing before touching it:
- The pick log (large, append-only) lives in its own IDB object store,
  separate from the rest of state, specifically so writing it isn't on the
  hot path of every other save.
- `STG_NAM_OBJ.iniStoFun()` runs and resolves *before* React mounts
  (`main.tsx`), so `store.ts`'s `loaStaFun()` can stay synchronous.
- A `localStorage` "warm mirror" (minus the pick log) is written whenever
  the tab hides, and on every save in a session running on localStorage.
- `iniStoFun` gives IndexedDB 3.5s (`BOO_DEA_NUM`) to open and read. A boot
  that misses it runs the whole session on localStorage, never switching to
  IndexedDB midway. Both copies carry a `__savedAt` stamp, and on the next
  boot a mirror newer than IndexedDB is adopted (`mirAdoFun`), keeping
  IndexedDB's pick log whenever the mirror's is missing or partial. Before
  this (fixed 2026-10-19), changes made in such a session, custom holidays
  most visibly, were rolled back on the next launch.
- `wipDatFun()` (Settings → "Reset all data") must clear every key this
  layer has ever written, across legacy naming generations (see
  `OWN_KEY_REG`).

### Domain modules (pure logic, no React)

These live in `src/core/`, encapsulate specific pieces of the
scheduling/picking model, and are imported by both the state layer and the
relevant tabs:
- `src/core/pickers.ts`: picker selection algorithms (random / weighted /
  dynamic / ease-up / ease-down); pure functions over an items snapshot.
- `src/core/cadence.ts`: per-picker "when do I surface" gating (daily /
  weekly / monthly / yearly) and period/anchor math.
- `src/core/conditionals.ts`: day-off gates that suppress dependent pickers
  for a day (probability / ease-up / ease-down / dynamic modes).
- `src/core/tasks.ts`: the reminders engine (statically-scheduled one-time
  or recurring tasks, distinct from randomly-picked items).
- `src/core/holidays.ts`: rule-based US holiday computation, fully offline.

`src/state/seed.ts` holds the canonical data model comment block,
`buiCleFun()` (what a fresh install starts from), and `MOD_DEF_OBJ` (the
picker modes). Read its top comment first when working on the data model;
it's the closest thing to a schema doc.

Each of these modules has a substantial header comment explaining its
model; read it before modifying, since the domain logic (drift/charge
values, weight semantics, "pending" mutations applied only on completion,
etc.) is non-obvious from the code alone.

### "Pending" pick mutations: a key invariant

Picking/re-rolling/sending an item to Today stages its value/weight
consequences as `entry.pending`; they are **not** applied to the
picker/item state until the entry is marked done (`enpAplFun` / `enpRevFun`
in `src/state/pending-mutations.ts`). Unchecking a done entry must exactly
revert via the `entry.revert` snapshot. If you touch `togDonFun`,
`swaIteFun`, `addEntFun`, or `skiEntFun` in `store.ts`, preserve this
staging: directly mutating item state on pick (instead of on completion)
breaks the "nothing changes until you actually do it" contract the whole
ease-up/ease-down/dynamic system relies on.
The one rework is Ease Down's own entry after a direct value edit (a Refill):
its staged decay was worked out from the value at pick time, so
`rebPenFun` in `pending-mutations.ts` reworks it to decay from the new value,
called from `updIteFun`. Before this (fixed 2026-10-26), an item refilled just
before running out still ended its streak once checked off.

### Logs are append-only and denormalized

`state.pickLog`, `state.conditionalLog`, `state.reminderLog`,
`state.reminderSkipLog`, `state.vacationLog` are flat, append-only arrays
(not per-entity tables) that power the Stats tab. Rows denormalize names
(`itemName`, `pickerName`, `group`, ...) so history survives renames/deletes
of the things it references. Don't refactor these into normalized
lookups without preserving that survivability property.

### UI support modules

- `src/ui/`: shared primitives and editors used by 2 or more features, one
  component or helper family per file (`icon.tsx`, `button.tsx`,
  `card-surface.tsx`, `collapse.tsx`, `info-tip.tsx`, `escape-cancel.ts`,
  `edge-fade.ts`, ...), plus the shared editors reused across tabs
  (`schedule-editor.tsx`, `cadence-control.tsx`,
  `conditional-controls.tsx`, `entry-editor.tsx`).
- `src/platform/appearance.ts`: palette tokens + theme application;
  deliberately split out of `app.tsx` to avoid an import cycle with
  `tab-settings.tsx`.
- `src/tabs/today/reorder.ts`: hand-rolled pointer drag-to-reorder for
  Today's Edit Mode (no external DnD library).
- `src/tabs/today/day-log.tsx`: per-group "what did the generator do today"
  audit panel, derived from the pick log.
- `src/onboarding/`: the first-run welcome modal and tour
  (`welcome-tour.tsx`), the tour engine (`tour-runner.tsx`), and the page,
  picker, reminder, and feature mini-tours. The tours drive the real app
  (not a mock overlay) and coordinate with other modules via a small event
  bus (`emlTouObj` in `src/state/tour-bus.ts`) and a couple of deliberate
  `window.__eml*` globals (see "Runtime globals on `window`" below).
- `src/help/`: the on-demand help mode (`mode.tsx`, plus its toggle, tip,
  geometry, per-page catalogs, and sample data).

### Runtime globals on `window`

A handful of `__`-prefixed globals (`__escStack`, `__escBound`,
`__emlGenerate`, `__dismissBootSplash`) are deliberate
cross-module registration channels (e.g. a component registers a callback on
mount so `index.html`'s boot script or the onboarding tour can call it
later), not accidental leaks. Leave them as globals rather than "fixing" them
into imports; the components that set them are meant to be reachable before/
outside the normal React import graph. Their types live in `src/globals.d.ts`
(along with `__APP_VERSION__`); a new global gets declared there too.

### PWA / deploy details

- Deployed to Netlify: `public/_redirects` is an SPA catch-all, `public/_headers`
  fixes the manifest's Content-Type. `index.html` contains a hidden static
  `<form name="support">` purely so Netlify's build-time form parser detects
  it; keep its field names in sync with `ConSupCom`'s submit logic in
  `tabs/settings/contact-support.tsx`, or submissions will be rejected.
- `VITE_TIP_URL` (set in Netlify's environment variables) is the Ko-fi
  page the About section's Buy Me a Coffee button opens in a new tab. Tips go
  through Ko-fi because Polar, which sells the paid sync upgrade, doesn't
  allow tips with nothing attached. A build without it shows that button
  disabled as Coming Soon, and the test server sets a same-origin
  placeholder (`TIP_URL_STR` in `tests/support/app.ts`).
- `vite-plugin-pwa` is configured with `manifest: false`; `public/manifest.webmanifest`
  is hand-written and linked from `index.html`; the plugin only precaches and
  injects the notification-click handler (`public/sw-notify.js`).
- **Files the worker leaves to the host** (Q135, added 2026-12-21): its
  `navigateFallbackDenylist` sends `/.well-known/` addresses and `.txt` and
  `.xml` files to the network, so an installed visitor opening `/llms.txt`,
  `/robots.txt`, or `/sitemap.xml` gets the file, not the app.
- **New versions** (added 2026-11-18): the generated worker takes over as
  soon as it installs (`autoUpdate`'s `skipWaiting` and `clientsClaim`, the
  same as come-hang's hand-written worker), and `platform/update.ts` brings
  the page along. It asks for an update each time the app returns to the
  foreground, and once a new version has taken control, it reloads while the
  app is hidden if nothing is under way (no editor on the Escape stack,
  support form, focused text field, or tour, and no account sync running or
  waiting to, which `state/sync-run.ts` reports through `synBusFun`), and
  otherwise shows `ui/update-note.tsx`'s Reload note at the top of the open
  tab, trying again when the app next hides or the sync ends.
  `tests/interaction/update.spec.ts` fakes the worker to check each case.
- The boot splash in `index.html` is pure CSS, faded out by
  `public/boot-splash.js` (no framework), whose constants mirror the splash's
  own loop, stagger, and fade timings: see the Boot Splash Styles summary
  there before changing the animation timing. It loads deferred, so it runs
  once the page is parsed, and `main.tsx` only calls
  `window.__dismissBootSplash` after the app has loaded its data and painted.

### Page speed

Added 2026-12-10, from PageSpeed's phone report on the home page (98 for
performance). Each finding was measured with Lighthouse 13.8 against the
build, served with `_redirects`, `_headers`, and compression.
- **Fixed**:
  - `public/llms.txt` sums up the app and links its three pages, and the SEO
    suite checks its links against the sitemap's.
  - `_redirects` answers every `/.well-known/` address with a 404 above the
    catch-all, so PageSpeed's agent audit no longer reads the app's page as a
    broken `ard.json`.
  - `_headers` caches `/assets/*` for a year, immutable. The icons and the
    preview image in `public/assets/` keep their names, so a changed one
    takes a new name, as `og-image-3.png` did.
  - `build.sourcemap` is on, since the repository is public, and the
    security suite's secret search reads the maps too.
  - The boot splash script and the service worker's registration script
    (`injectRegister : 'script-defer'`) load deferred, which took the first
    paint from about 1.20s to 1.05s.
  - `fonPreFun` in `vite.config.ts` preloads Geist on every page. Geist Mono
    isn't preloaded: the splash is set in it, and its preload moved the
    largest paint from about 1.1s to 3.4s. The two wordmark faces aren't
    either, since phones don't show the wordmark.
  - The splash's check pop plays on its SVG rather than its token, which
    also plays the token loop, since two animations moving one transform
    can't run off the main thread.
- **Accepted, with their measured cost**:
  - **Render-blocking CSS** (about 450ms in Lighthouse's estimate): the
    app's stylesheet is 345 KB (43 KB gzipped), so inlining it would grow
    every page load and lose its year-long cache, and the rule keeps
    stylesheets as files.
  - **Unused JavaScript and CSS** (about 116 KB and 28 KB): the app is one
    907 KB bundle (257 KB gzipped), react-dom about 200 KB of it, the five
    tabs about 300 KB, and help mode and the tours about 150 KB. Loading the
    tabs, help mode, and the tours as files of their own is the fix, a large
    change, since the tours drive the real tabs.
  - **Forced reflow** (about 60ms in a CPU-throttled run): the first layout
    of the newly mounted app, read by the tab indicator's measurement in
    `app.tsx`, the Today tab's sticky offset, and the rails' edge fades.
    Moving those reads after a paint would only move the same layout and
    risk the indicator showing in the wrong place for a frame.
  - **One long task** (about 230ms throttled, 150ms of it script): the
    app's first render, which the bundle split above would shrink.
  - **Non-composited animations**: the rails' edge fades ease registered
    custom properties for their masks, and the welcome modal's focused
    button eases its focus ring's outline, both paint-only by nature.
- **Hosts add nothing**: Netlify's "Powered by Netlify" badge and
  Cloudflare's real-user measurements are both off (confirmed by the user),
  and on 2026-12-21 `/`, `/privacy`, and `/terms`, fetched live with a
  browser's user agent, carried neither script.
- **After a deploy**, PageSpeed is rerun on `/`, `/privacy`, and `/terms`.

### Where data lives

Added 2026-10-20. None of this is secret: the security is in
`firestore.rules`, not in the layout.
- **IndexedDB** (`storage.ts`): database `easemylife`, version 1, with two
  object stores, each holding one record under the key `main`:
  - `state`: the whole state except the pick log, stamped `__savedAt`.
  - `picklog`: the pick log array alone, kept apart so other saves don't
    rewrite it.
- **localStorage**, every key starting `easemylife.` and kept by the boot
  sweep's `LIV_KEY_ARR`:
  - `v2`: the warm mirror, the state without its pick log, marked
    `__mirrorNoLog`, or a full copy marked `__logPartial` in a fallback
    session, and stamped `__savedAt`.
  - `mirrorat`: when the mirror was written.
  - `idbboots`: the count of clean IndexedDB boots, which gates the sweep.
  - `snapshot.pre-idb`: a rollback copy from the first IndexedDB migration,
    retired after a few clean boots.
  - `notifyasked`: whether the app already asked for notification
    permission.
  - `notifiedday`: the last local day a notification fired, so it fires
    once a day.
  - `persistasked`: whether the app already asked for persistent storage.
  - `signedin`: `1` once this device has signed in, so Firebase loads at
    launch.
  - `signinemail`: the address an emailed link went to, until it's used.
  - `syncmeta`: this device's sync record, JSON `{ changedAt, docs, rev, uid
    }`: when it last changed, and the hashes and revision of its last sync,
    for that account only.
- **sessionStorage**, one key, `easemylife.resetnote`: a flag `1` that
  Settings' "Reset all data" writes after the wipe and just before its reload,
  and that the next launch (`ui/announce.ts`) removes and announces as "All
  data reset." once, since an announcement made before the reload is lost.
- **Firebase Auth** keeps its own session in the `firebaseLocalStorageDb`
  IndexedDB database. An account's `paid: true` custom claim, set only by the
  Polar webhook, is what unlocks sync.
- **Firestore**, one tree per account:
  - `users/{uid}`, the manifest: `docs` (document id to hash), `prior` (the
    previous revision's `docs`, kept for cleanup), `rev` (one more per
    commit), `savedAt` (the later side's save time, in milliseconds), and `v`
    (the schema version).
  - `users/{uid}/docs/{id}~{hash}`, one document version: `{ text }`, its
    canonical JSON (keys sorted).
  - The ids are `core` (the state without the logs, `appearance`, `ui`, and
    the `__` markers) and `{log}-{YYYY-MM}` for each month of `pickLog`,
    `conditionalLog`, `vacationLog` (by `date`), `reminderLog` (by
    `completedAt`), and `reminderSkipLog` (by `skippedAt`). The hash is the
    canonical JSON's FNV-1a, as 8 hex digits.
  - An upload writes new versions beside the old ones, then commits the
    manifest in a transaction only on the revision it was built from. Old
    versions are deleted one revision late. A missing manifest reads as an
    empty copy, never as everything deleted.
- **Polar**: each checkout carries the account's id as the customer's
  `external_customer_id` and as `metadata.firebaseUid`, and the webhook
  matches an untagged order by email.

### Paid sync

Added 2026-10-20, on the `paid-sync-accounts` branch, and shipped in 1.0.0
on 2026-10-21. A
one-time purchase lets an account sync the whole state between devices,
local first: the app still runs entirely on-device, and syncs in the
background.
- **Engine**: `state/sync-docs.ts` splits the state into a core document
  and one document per log per month (leaving out `appearance` and `ui`,
  which stay per device), `state/sync-merge.ts` merges a document both sides
  changed, and `state/sync-engine.ts` runs one sync against any backend.
- **Firebase**: project `ease-my-life-4ce18` on the free Spark plan, Firestore
  in `nam5`, with Google and email-link sign-in. `platform/firebase.ts` holds
  its public config and sign-in calls, and `platform/cloud-backend.ts` stores
  the cloud copy (see its summary for the layout). Both load only for
  someone using an account. A build with `VITE_FIREBASE_EMULATOR` set talks
  to the local emulator under the `demo-ease-my-life` project instead.
- **App Check** (added 2026-10-26, enforced on Firestore 2026-10-31 and on
  Authentication 2026-11-03):
  `platform/firebase.ts` starts App Check with reCAPTCHA Enterprise right
  after the app is created, before Auth or Firestore make a request, with
  its token refreshed automatically and lasting a day (set in the Firebase
  console). The site key is public, registered for `easemylife.app` only.
  - **Emulator builds skip it**, since the emulator never checks App Check.
  - **A dev server against the real project** uses App Check's debug mode:
    set `VITE_APP_CHECK_DEBUG` in an untracked `.env.local` to a debug token
    registered under App Check, Apps, Manage debug tokens. Without one, the
    SDK prints a new token to the console to register.
  - **reCAPTCHA's badge is hidden** by the SDK, so the Account section's
    sign-in row carries Google's required notice, and the privacy policy
    describes the check. reCAPTCHA's free Essentials tier allows 10,000
    checks a month, and errors past that rather than charging.
  - **Enforcement**: Cloud Firestore has been enforced since 2026-10-31,
    after its requests and Authentication's showed 100% verified from
    2026-10-29, and sync was checked by hand on Windows Firefox and Android.
    Authentication followed on 2026-11-03, checked with a sign-out, a
    sign-in, and a sync between devices. Un-enforcing in the console's App
    Check APIs tab undoes either, with no deploy.
  - **Deploy previews can't sync** (decided 2026-10-31):
    `deploy-preview-N--ease-my-life.netlify.app` isn't on the reCAPTCHA key,
    so its requests fail App Check, which is accepted, since sync is covered
    by the emulator suites and checked by hand on the live site.
  - **An app version without App Check can't sign in or sync** until it
    updates, though it keeps working on the device.
- **Rules**: `firestore.rules` gives each account its own copy, and needs a
  verified email and the `paid` custom claim, which only the payment webhook
  sets. They're published by pasting into the console's Firestore Rules tab
  (or `npx firebase deploy --only firestore:rules`).
- **Payments**: Polar sells the one-time upgrade. `netlify/handlers/
  checkout.mts` verifies the buyer's ID token and asks Polar for a checkout
  of the private Ease My Life Sync product, tagged with the account's id, and
  `netlify/handlers/polar-webhook.mts` checks Polar's signature and sets the
  `paid` claim on `order.paid` (clearing it on a full refund). The production
  site uses live Polar and every other deploy the sandbox (`netlify/lib/
  polar.mts` holds both products). The five-minute timestamp window is the
  replay guard: a repeated event within it only sets the same claim again,
  which the payments suite checks, so event IDs aren't stored.
  Netlify holds `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`,
  `POLAR_ACCESS_TOKEN`, and `POLAR_WEBHOOK_SECRET` as secrets, the Polar ones
  per deploy context. Back from the checkout (`?purchase=sync`), the app
  renews its token every few seconds until the claim arrives.
  The price ($9.99) lives in three places that must agree: the Polar
  product, `SYN_PRI_STR` in `constants.ts` (shown on the Unlock row), and
  the second offer in `index.html`'s JSON-LD.
- **Function bundling**: the function sources live in `netlify/handlers/`,
  and `npm run build` ends with `build:functions`, which bundles each one with
  esbuild into `netlify/functions/` (git-ignored), where Netlify finds them.
  Netlify's function runtime can't `require()` an ES module, which
  `firebase-admin` does when it loads `jose`, so unbundled functions crashed
  on load with `ERR_REQUIRE_ESM` (found 2026-10-20; neither
  `AWS_LAMBDA_JS_RUNTIME` nor a `netlify.toml` bundler setting fixed it, and
  the user's projects keep Netlify config in `_headers` and `_redirects`, not
  `netlify.toml`). A bundle can be checked locally by loading it under `node
  --no-experimental-require-module`.
- **Running it**: `state/sync-run.ts`'s `useSynRunFun`, called once in
  `app.tsx`, follows the account and syncs on launch, on focus or coming
  online, two minutes after the last change, and on hide with a change
  waiting. Its keys (`ACC_SIG_STR`, `SIG_EMA_STR`, `SYN_MET_STR`) live in
  `storage.ts`'s `LIV_KEY_ARR`, which the boot sweep keeps. The Settings
  Account section is `tabs/settings/account-section.tsx`.
- **A new day's list waits for sync** (fixed 2026-10-31): on a device
  following an account (`synNeeFun`), Today's daily auto-generator first
  calls the hook's `synBefFun`, which waits up to 10 seconds for the account
  and a sync, then reruns its check on the synced state. Building always
  happens inside the effect itself: building after the wait used a stale
  closure, which the simulation caught. Before this, a device opened with an
  old list built its own before its launch sync, saved last, and won the
  conflict, replacing the list another device had already checked off.
  `tests/account/sync.spec.ts` covers it.
- **Headers**: `public/_headers`' Content-Security-Policy names Firebase's
  addresses, App Check's, and reCAPTCHA's. Vite's dev server doesn't apply
  that file, so the security suite applies it to the preview build, and a
  change to it is proven for real on a Netlify deploy preview. Its
  `style-src` keeps `'unsafe-inline'` (recorded 2026-11-18, per the security
  rule): the boot splash's critical CSS is inline in `index.html` so it
  paints before any request, and React sets many components' sizes and
  positions through style attributes. `script-src` allows no inline code.
- **WebKit and the emulator**: Playwright's WebKit stalls on Firestore's
  streaming connection to the plain-HTTP emulator, so emulator builds force
  long polling. Real Safari against the real project is checked by hand.

### Legal pages

Added 2026-10-26. The privacy policy and terms have fixed addresses,
`/privacy` and `/terms`, which Google's OAuth verification and app listings
ask for, beside the Settings modal that shows them in the app.
- **One copy of the text**: the documents live in
  `tabs/settings/legal-text.tsx`, which imports only React. The modal
  (`legal-docs.tsx`) renders them, and so does the build.
- **The pages**: `privacy.html` and `terms.html` sit beside `index.html` as
  extra build inputs (`build.rolldownOptions.input`). Each holds an empty
  article naming its document, which the `legPagFun` plugin in
  `vite.config.ts` fills by loading `legal-text.tsx` through Vite's
  `runnerImport` and rendering it with `renderToStaticMarkup`, in dev and in
  builds, so the text is plain HTML that reads without JavaScript. They live
  at the root rather than in `public/`, since Vite has to process them.
- **Their script and styles**: `tabs/settings/legal-page.ts` loads the
  global stylesheets and `legal-page.css`, a plain sheet since static HTML
  can't read a module's hashed classes, and handles the skip link's click.
  The pages' body class lets the window scroll, since a scrolling body is a
  Tab stop in Firefox, ahead of the skip link.
- **Serving them**: `public/_redirects` rewrites `/privacy` and `/terms` to
  their files ahead of the app's catch-all, and the sitemap lists both. The
  service worker precaches them, and Workbox's clean URL matching serves them
  before its app fallback (checked in all three engines).
- **Checked** by `tests/accessibility/legal-pages.spec.ts` in all three
  engines: axe at 375 and 1,280px, the skip link, every link and button's
  name, a Tab walk, reflow at 320px, and no motion under reduced motion.
- **Editing the text**: change `legal-text.tsx`, and the modal and both
  pages follow.

### Hosting and DNS

Updated 2026-10-14. easemylife.app is registered at name.com and uses
Cloudflare's nameservers, on the Free plan, in front of Netlify.
- **Records**: `@` and `www` are proxied CNAMEs to `ease-my-life.netlify.app`
  (Cloudflare flattens the one on the bare domain), which replaced fixed A
  addresses that were no longer Netlify's current ones. Titan's MX records,
  SPF, the `titan1._domainkey` DKIM key, and DMARC (`p=none`, reports to
  support@easemylife.app) are DNS only.
- **Settings**: SSL/TLS Full (strict), Automatic HTTPS Rewrites on, Always
  Use HTTPS and HSTS off, and a minimum of TLS 1.2.
- **Redirects and HSTS come from Netlify, not Cloudflare**: Netlify sends
  `http` to `https` and `www` to the bare domain, and `public/_headers` sends
  HSTS. Cloudflare passes all of it through, so it has no rules of its own.
- **Changing the site records later**: they can stay proxied, since
  Cloudflare's certificate already covers the domain. A domain newly added
  to Cloudflare needs its site records set to DNS only until its certificate
  is active, or visitors meet a certificate error in between (TechGeek.dev's
  move on 2026-10-14 did it that way).
- **DNSSEC** (turned on with the user 2026-10-16, with techgeek.dev and
  techgeek.cards): Cloudflare signs the zone, and its DS record (key tag
  2371, algorithm 13, digest type 2) is entered at name.com, with Max Sig
  Life left blank. Netlify's old DNS zone for the domain was deleted first,
  since Netlify's nameservers keep answering unsigned for resolvers that
  still remember them. Before ever moving the domain off Cloudflare, turn
  DNSSEC off there and remove the DS record at name.com, then wait a day
  before changing nameservers.
- **Netlify's certificate**: Netlify still issues the site's own
  certificate, which Full (strict) requires, and renews it without its DNS
  zone. It renewed on November 22, 2026 (Let's Encrypt, for the bare domain
  and `www`, confirmed by the user 2026-12-29) and renews again before
  February 20, 2027, so check the project's Domain management, HTTPS section
  after that renewal. If renewal fails, set `@` and `www` to DNS only for a
  few minutes, renew, and proxy them again.

## Project-specific rules

Every formatting, naming, comment, copy, and commit rule lives in the
user-level `~/.claude/CLAUDE.md`, which applies to all projects. This repo
is where those rules were developed, so its files are the examples cited
there. This section holds only what applies to this project.

### Select arrows: the browser's own

Decided 2026-11-18, in the full audit. The user-level "Dropdown Arrows: An
SVG File" rule draws each select's arrow from an SVG file with its color
written out, since a file can't read a custom property. This app's themes,
dark ones and user-made ones included, change every surface a select sits
on, so no one written-out color matches them all. The 29 selects (the Data
tab's cadence and sort selects, and the shared cadence and schedule editors'
anchor selects) keep the browser's own arrow, which follows the page's color
scheme. Vite's `assetsInlineLimit : 0` and the policy's lack of `data:` still
apply.

### Day Log icons: their own set

Decided 2026-12-09, in the full audit. `tabs/today/day-log.tsx`'s
`IcoSetCom` stays its own icon component rather than drawing through
`ui/icon.tsx`'s `IcoSvgCom`: its glyphs are drawn differently (its check,
cross, moon, and chevron), it holds six shapes the shared set lacks, and its
legend sets each glyph's stroke width (2 by default, up to 3), while
`IcoSvgCom` draws every icon at a fixed 1.6 with no stroke width prop.
Moving it over would change what the panel draws.

### Icon tables: grouped by kind

Decided 2026-11-28, in the full audit. The user-level object rules ask for
one alphabetized run of keys with the long outliers last. The icon lookup
tables are the exception: `ui/icon.tsx`'s `icoPatObj` keeps its three
groups (the icon names, then the two element-named entries, then the tab
ids), and `tabs/today/day-log.tsx`'s `isePatObj` keeps its own, each group
alphabetized within itself and 1 blank line from the next. The icons are
grouped by type, so one is easy to find by what kind of icon it is, which
a single A to Z list mixed with the tab ids would lose.

### New persisted fields

Decided 2026-10-04. A field newly added to persisted user data (state,
items, pickers, Today entries, revert snapshots, ...) uses the same plain
camelCase as the existing persisted fields (`periodKey`, `activeItemId`)
rather than the 6-character property rule, so the whole persisted schema
can be renamed together in the planned migration-layer pass. E.g. a
picker's own `lastRunPeriod`, the period start of its last completed
non-daily run.

### Modal, help tip, and field label decisions

Decided 2026-12-07, in the full audit.

- **The first-run welcome modal closes only through its buttons** (Q87): not
  on Escape and not on a tap of the dimmer, so a stray tap can't skip the
  onboarding. This is an exception to the modal layer rule, which closes a
  layer on both. The tutorial intro cards follow the rule (Q216, decided
  2026-12-30): Escape or a tap on their dimmer acts as their "Skip".
- **An open help tip stays open on another click** (Q88): a click on another
  tagged element opens that element's tip in its place, and a click on the
  tab bar or the help toggle leaves the tip open. This is intended.
- **An in-place edit field is labelled by its row** (Q89): the inline fields
  that edit a row where it sits (a group, an item, and the Data tab's row
  names) take their name from that row, and a Settings field (the holiday add
  form's name and date, the custom theme name, and the run time) from its
  section's heading. Each carries an `aria-label` and no visible label of its
  own. The Today tab's quick-add reminder field takes its name from the
  Reminders section's header the same way (Q134, decided 2026-12-21).

### Project-scoped naming overrides

Each of these resolves a naming collision that only exists in this
codebase, so it applies here and nowhere else.

- **No word but Component takes `com`** (decided 2026-11-20, in the full
  audit): `com` is Component, the most loaded segment here, so the other
  words that start with it move off it. Commit takes `cmt` and Compute or
  Computed takes `cmp` (the overrides below); Complete or Completed takes
  its synonym Full or Done, whichever reads true and is free (`isaFulBoo`,
  `donBoo`); Compensation takes Offset (`scrOffNum`); any other word takes
  a synonym. Scoped to ease-my-life ONLY, for the same reason as
  `rmn`/`rmv`.
- **Cloud uses `cld`, not `clo`** (decided 2026-11-20, in the full audit):
  `clo` is Close in hundreds of names here, and Phase A's `clu` reads as
  club or clue, so Cloud takes its consonant skeleton `cld` (`cldDelBoo`,
  `delCldFun`). Scoped to ease-my-life ONLY, for the same reason as
  `rmn`/`rmv`.
- **Trigger/Triggered uses `trg`, not `tri`** (a project-scoped
  decision, reversing an earlier sweep that had moved `trgValBoo`/
  `trgEleRef`/`trgCurEle`/`trgRecObj` to `tri`). `tri` had become
  overloaded with three unrelated words at once: Trigger (the tooltip's
  own `triEleRef`/`triCurEle`/`triRecObj` in `ui.jsx`, `triValBoo` in
  `store.ts`/`seed.ts`/`conditionals.ts`, `triFlaBoo`), Trimmed
  (`namTriStr`), and Try. Per the user's own choice, Trigger takes its
  consonant skeleton `trg` (the same style as `rcd`/`rmn`/`rmv`),
  Trimmed keeps the literal `tri` (e.g. `tab-today.tsx`'s own
  `triValStr`), and Try uses its own complete 3-letter word `try` (e.g.
  `onboarding/app-features.tsx`'s own `tryCouNum`/`tryColFun`). Being
  applied file by file as each file is next reviewed, not in one sweep.
  Scoped to ease-my-life ONLY, for the same reason as `rmn`/`rmv`.
- **Weekend uses `wkd`, not `wee`** (a project-scoped decision): the
  literal `wee` already means Week heavily throughout this codebase,
  and Phase A's own first candidate `wek` was a documented Week
  miscorrection, so per the user's own choice Weekend keeps its
  consonant skeleton `wkd` (e.g. `tasks.ts`'s own `isaWkdBoo`).
  Scoped to ease-my-life ONLY, for the same reason as `rmn`/`rmv`.
  Weekday takes its consonant skeleton `wdy` the same way (decided
  2026-12-12, `tasks.ts`'s `isaWdyFun`), since its literal `wee` is Week.
- **Truncated uses `trn`, not `tru`** (a project-scoped decision): the
  literal `tru` reads as "true" and already means True in this
  codebase (`conditionals.ts`'s own `truOddFun`, True Odds Function),
  so per the user's own choice Truncated takes its consonant skeleton
  `trn` (e.g. `ui.jsx`'s own `texTrnBoo`/`cheTrnFun`, and InfTipCom's
  `trnOnlBoo` prop). Scoped to ease-my-life ONLY, for the same reason
  as `rmn`/`rmv`.
- **A project-scoped override, requested by the user, when Phase A/B
  escalation itself keeps colliding**: `onboarding-checklist.ts`'s own
  `cheStaFun` returns a `remaining` count that would normally truncate
  to `rem`, but `rem` is used dozens of times for "Reminder" throughout
  THIS project specifically (`remActRef`, `remAncObj`, `remCouNum`,
  `remIteArr`, ...), squarely the "heavy pre-existing overload" case
  just above. Phase A's own escalation candidate, `rea`, doesn't help
  either: it already carries two different meanings within this exact
  file alone (`reaGenFun` = Ready, `reaPicFun` = Real), so escalating
  into it would trade one collision for a worse one. Per the user's
  own explicit request, `remaining` is truncated to `rmn` instead (its
  leading consonant skeleton, Re-m-n, vowels dropped, rather than any
  letter found via the documented Phase A/B position-escalation
  method), giving `rmnNum`. **This exact resolution (`remaining` →
  `rmn`) is scoped to ease-my-life ONLY**, because `rem` = Reminder is
  specifically what makes it necessary here; it is NOT a general
  consonant-skeleton technique to reach for on a different project,
  where `rem` would truncate to "Remaining" the normal way with no
  such conflict.
- **The same override extended to Remove/Removing, requested by the
  user**: `rem` = Reminder blocks "Remove" and "Removing" the same way
  it blocks "Remaining", so both use their consonant skeleton `rmv`
  instead of the literal `rem` or Phase A's own `reo`, which reads far
  less clearly. E.g. `tab-data.tsx`'s own `rmvIdeStr` (Remove
  Identifier String, the id passed to `delIteFun`/`delConFun`) and
  `rmvPicStr`/`setRmvPicStr` (Removing Picker String, the card playing
  its removal animation). This is separate from the store actions'
  own `del` for "remove" (`delIteFun`, `delPicFun`, ...), which was
  chosen for those action keys specifically. Scoped to ease-my-life
  ONLY, for the same reason as `rmn`. Other files' own `rem`-as-
  Remove/Removing names (e.g. `remIdeSet`) get fixed during each
  file's own review. Decided 2026-11-20: Remapped takes `rmp` the same
  way (`migrate.ts`'s `rmpOrdObj`), since `rem` is Reminder here and
  Phase A's `rea` already means Ready and Real. Remote takes `rmt` and
  Remembered takes `rmb` the same way (decided 2026-11-20, sync-docs'
  `rmtDocObj`, sync-run's `rmbAdrStr`). Also decided
  2026-11-20: User takes `usr` (`appearance.ts`'s `usrColObj`), since
  its literal `use` would read as a hook name's prefix.
- **A second project-scoped override, requested by the user, this
  time keeping the ORIGINAL unescalated abbreviation rather than
  accepting a genuinely clean escalated candidate**: `reorder.ts`'s
  own `cmpTarFun` (Compute Target Function) keeps its literal `cmp`
  for "Compute" instead of the normal first-3-letters truncation
  `com`, even though `cmp` doesn't match any real word's own literal
  first 3 letters at all. `com` itself is unusable here (`Component`,
  the single most heavily-loaded segment in this whole codebase, on
  the order of 2,700 uses); Phase A's own escalation candidates fare
  no better: `cop` (the word's own 4th letter) is already `Copy`
  (roughly 116 uses), and `cou` (5th letter) is already `Count`
  (roughly 306 uses), both squarely the "heavy pre-existing overload"
  case rather than a safely available letter. The next Phase A
  candidate, `cot` (6th letter), genuinely IS clean (zero existing
  uses anywhere), but per the user's own explicit preference, `cmp`
  (the common real-world abbreviation for "compute"/"compare") was
  kept as-is instead, since it already reads clearly on its own even
  though it isn't a literal segment truncation or an escalation
  result. **This exact resolution (`Compute` → `cmp`, staying
  unescalated) is scoped to ease-my-life ONLY**, since it depends on
  `com`/`cop`/`cou` all already being unusable in THIS codebase
  specifically; on a different project, `Compute` would truncate to
  `cot` (the first genuinely clean Phase A candidate) or its own
  literal first-3-letters form, with no such conflict and no reason
  to keep `cmp` unescalated.
- **A third project-scoped override, the same shape as `cmp`**:
  `picker-controls.tsx`'s own `cmtGroFun` (Commit Group Function) keeps `cmt`
  for "Commit", per the user's own explicit preference. The literal
  first-3-letters `com` is Component (the same heavy overload as the
  `cmp` case), and Phase A's own first clean candidate would have been
  `coi`, which reads far less clearly than `cmt`. Scoped to ease-my-life
  ONLY, for the same reason as `cmp`.
- **A fourth project-scoped override, splitting `rec` between Record
  and Rect**: `rec` had grown into two heavy meanings at once, Record
  (`tasRecObj`, `picRecObj`, `entRecObj`, ...) and Rect, a bounding box
  (`scrRecObj`, `cliRecObj`, `butRecObj`, ...), so a name like
  `curRecObj` couldn't be read without checking what it held. `rec` now
  means Rect only, and Record uses its consonant skeleton `rcd`
  (`tasRcdObj`, `picRcdObj`, ...), per the user's own explicit choice;
  Phase A's own Rect candidate `ret` was rejected since it reads as
  Return. Being applied file by file, as each file is next reviewed,
  not in one sweep: `curRecObj` and `tarRecObj` hold a record in some
  files and a rect in others, so every instance is checked by hand.
  Where a better word than Record exists, use it instead (e.g.
  `group-entries.ts`'s own `groBucObj`, a bucket pulled from
  `groBucMap`). Recurring, whose literal first 3 letters are also
  `rec`, takes Phase A's `reu` instead (Recurring's 4th letter), e.g.
  `tasks.ts`'s own `isaReuFun`. Reconcile, whose Phase A letters all
  collide (`reo` is Reopen, `ren` is Rename), uses its synonym Sync
  instead, e.g. `store.ts`'s own `stkSynFun`. Scoped to ease-my-life
  ONLY, for the same reason as `rmn`/`rmv`.
