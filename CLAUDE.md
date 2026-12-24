# Tabscape

Chrome MV3 extension that replaces the new tab: wallpaper with the clock behind the landscape, an app dock, search, widgets, Notes, Keep watching, and an on-device 3D Wallpaper Engine. Plain HTML/CSS/ES modules. **No framework, no build step, no npm dependencies** — don't add any.

## Workflow

- Run tests: `node --test tests/*.mjs` (Node 20+). Also check `manifest.json` still parses.
- To see a change: reload Tabscape's card on `chrome://extensions`, then open a new tab. The user loads the extension; Claude can't do "Load unpacked".
- **Don't commit, push or tag unless the user asks.** Changes are made and checked locally first.
- Releases are cut by pushing a `vX.Y.Z` tag that matches `manifest.json`'s version (see `.github/CONTRIBUTING.md`). Never tag on your own.

## Map

- `newtab.html` + `styles.css` → entry `js/app.js` (boot, settings, modes, dock, icons, wallpapers, clock, weather, Keep watching, update notice). `SETTINGS` array in app.js drives the settings panel; `SHARED_KEYS` are shared across modes, `CLOCK_KEYS` are per wallpaper.
- `js/widgets.js` — widget layer and grid, plus core types. More types in `widgets-more.js`, `team-widgets.js`, `google-widget.js`, merged into `WIDGET_TYPES`. The header comment of widgets.js documents the type fields (`name`, `description`, `icon`, `create`, `mount(body, widget, api)`, `sizes`, `settings`, `theme`, …). Use only the existing sizes (`2x2`, `2x4`, `4x2`, `4x4`; columns × rows). The GitHub widget in widgets-more.js is the reference example for fetch + cache + draw.
- `js/search.js` — engines and `!` bangs (tested in `tests/search-bangs.test.mjs`).
- `js/background.js` — service worker: Gmail slot lookup (declarativeNetRequest session rule), opening Tabscape after install, and reminder alarms + notifications.
- `engine.html` / `js/engine.js` / `js/wallstore.js` — 3D Wallpaper Engine (ONNX Runtime Web in `vendor/ort/`, single-threaded; wallpapers and model in IndexedDB). Opens as an overlay iframe and talks to the parent with `postMessage`.
- `js/watch-*.js` — content scripts for Prime Video / Netflix / JioHotstar (matches listed in `manifest.json`).
- `js/updates.js` / `js/updater.js` / `js/unzip.js` — daily GitHub release check and in-place "Update now" (staged write, `manifest.json` last). Safety-critical: covered by `tests/update-safety.test.mjs` and `tests/unzip-limits.test.mjs`.
- Helpers: `store.js` (chrome.storage.local with localStorage fallback), `motion.js`, `palette.js`, `ui-dialog.js` (`uiConfirm`/`uiAlert`, use instead of native dialogs), `timefmt.js`, `quiet-errors.js`.
- `website/` — separate marketing site (uses GSAP from a CDN; this is the only place a CDN is allowed). Not shipped in the extension zip (`.gitattributes` export-ignore).

## Rules

- **Never rename storage keys, IndexedDB names or saved data shapes.** If data must change shape, migrate and keep reading the old shape (see `migrate()` / `normalize()` in app.js, `applySize()` in widgets.js). Unknown widget types must be skipped, not crash (`isKnownWidget`).
- **Calm:** new UI is quiet by default, nothing blinks or demands attention.
- **Private:** no analytics or servers. Network requests only for features the person uses. Tokens/accounts stay local and are excluded from backups.
- **Reduced motion:** skip or shorten animations when `reducedMotion()` (from `js/motion.js`) is true.
- **Errors:** handled failures use `note()` from `quiet-errors.js` (console.debug). Don't use `console.warn`/`console.error` for expected failures — they show up as errors on `chrome://extensions`. `quiet-errors.js` must stay the first import in app.js and engine.js.
- **Permissions:** any new manifest permission needs a plain-words row in the README's permissions table.
- **CSP:** extension pages allow only `'self'` scripts (+ `wasm-unsafe-eval`). No inline scripts, no remote code.
- Add a Node test for new logic that runs without a browser (parsers, URL builders, version logic). Tests stub `window`/`matchMedia` when they import browser modules.
- Match the existing style: small modules, plain-English comments explaining *why*, user-facing copy in short plain sentences.
