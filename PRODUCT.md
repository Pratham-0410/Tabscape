# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: Chrome (and Chromium) users who open dozens of new tabs a day and want that moment to feel calm rather than busy. Dev-leaning: a deliberate power-user layer serves students, developers and competitive programmers (developer search shortcuts, coding contests, GitHub/GitLab/Jira widgets) without making the page feel like a developer tool for everyone else.

Job: glance at the time, jump to an app or search, and get on with it, in a split second, many times a day. Secondary jobs: switching context between Chill and Work modes, quick notes and to-dos, picking up a show where they left off.

## Product Purpose

Tabscape replaces Chrome's new tab page with a TV-home-screen-style scene: a full wallpaper, a large clock tucked behind the landscape, and a small dock of the user's own apps. It exists because new tab pages either overwhelm (tiles, news, counts) or feel empty. Success is a new tab that opens instantly, feels like looking out of a window, and still gets the user where they're going in one action.

## Positioning

The clock sits *behind* the subject of the wallpaper (hills, trees, mountains), part of the scene rather than an overlay, and the 3D Wallpaper Engine lets users do the same with their own photos using an on-device depth model. Combined with no account, no server and no tracking, it's a calm, private home screen, not a productivity dashboard.

## Operating Context

- Chrome extension, Manifest V3, overriding the new tab page. Distributed as a GitHub release zip loaded unpacked; in-app updater pulls new releases from GitHub. Chrome Web Store is on the roadmap but not imminent; store assets are not an upcoming surface.
- Seen at every new tab, often for under a second, at desktop sizes, day and night (night mode exists).
- Surfaces: `newtab.html` (home screen, dock, search, widgets, settings, Notes), `engine.html` (3D Wallpaper Engine), `blocked.html` (Pomodoro focus block page), plus content scripts on Prime Video, Netflix and JioHotstar for Keep watching.

## Capabilities and Constraints

- Clock with wallpaper-derived colours, size/weight/fade/position, 12/24h; four built-in wallpapers (Dusk, Glen, Mist, Mountains) each with its own clock position; auto dark text on light wallpapers.
- Dock (Bar or Drawer), auto name/icon from a pasted link, drag reorder, keyboard navigation. Unified search across apps and web engines, with `!` developer shortcuts; typing anywhere starts a search.
- Modes (Chill, Work, more), each with its own apps, wallpaper and clock; optional fully separate setups.
- Widgets: To-do, Notes, Sticky note, Pomodoro (optional site blocking), World clock, Weather, Calendar, Events, App folder, Gmail accounts, GitHub, GitLab, Jira, Pinterest, Coding contests. Grid snap or free placement, multiple sizes, per-widget settings.
- Notes app overlay; Keep watching for three streaming services; backup export/import.
- **Hard constraint:** plain HTML, CSS and JavaScript modules. No framework, no build step.
- **Hard constraint:** private by default. No backend, analytics or cookies; network only for features the user uses; tokens stay local and out of backups.
- Must respect `prefers-reduced-motion`.

## Brand Commitments

- Name: Tabscape. Logo at `assets/logo.svg` / `assets/logo.png`.
- Voice: plain, warm, unhurried; short sentences, no hype ("Made with care").
- **Binding:** the clock-behind-the-landscape scene is the signature and stays the centrepiece.
- **Binding:** quiet by default. New features and widgets start off or out of the way; nothing blinks, badges or asks for attention.

## Evidence on Hand

- Built-in wallpapers with foreground cut-outs in `assets/` (`wallpaper-*.jpg`, `wallpaper-*-fg.webp`, thumbs).
- Product screenshot: `assets/screenshot.jpg`.
- README feature list, privacy and permissions explanations.
- No user testimonials, usage numbers, press or store ratings exist; don't fabricate any.

## Product Principles

1. **Calm first.** The picture and the time own the page; everything else stays small and soft until it's needed.
2. **Yours, not ours.** The user's apps, wallpapers, layout and modes, not a feed of our choosing.
3. **Private by default.** Nothing leaves the browser unless the user connects a service themselves.
4. **Instant and light.** A new tab must open immediately; no framework weight.
5. **Power without noise.** The developer layer is there for those who reach for it and invisible to those who don't.

## Accessibility & Inclusion

Respect reduced motion (skip animations); keyboard navigation for dock and search; text stays readable on any wallpaper (auto dark text on light wallpapers).
