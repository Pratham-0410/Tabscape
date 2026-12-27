---
name: Tabscape
description: A calm new tab for Chrome; the clock lives behind the hills.
colors:
  teal-ink: "#0b1a1d"
  glass: "rgba(14, 26, 30, .5)"
  glass-strong: "rgba(14, 26, 30, .74)"
  stroke: "rgba(255, 255, 255, .13)"
  frost: "#f2f6f7"
  muted-frost: "rgba(230, 240, 242, .74)"
  dusk: "#e7b383"
  on-frost: "#111111"
typography:
  display:
    fontFamily: "Oswald, sans-serif"
    fontSize: "min(35vh, 44vw)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Oswald, sans-serif"
    fontSize: "clamp(32px, 3.4vw, 50px)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "0.005em"
  title:
    fontFamily: "Oswald, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.2
  hook:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(18px, 3vh, 32px)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.005em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 450
    lineHeight: 1.55
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1
  channel-tag:
    fontFamily: "Oswald, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.14em"
rounded:
  check: "6px"
  tip: "10px"
  chip: "13px"
  tile: "17px"
  widget: "22px"
  panel: "24px"
  dock: "28px"
  pill: "99px"
spacing:
  page: "clamp(18px, 3vw, 40px)"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  panel: "clamp(22px, 2.4vw, 32px)"
components:
  button-download:
    backgroundColor: "{colors.frost}"
    textColor: "{colors.on-frost}"
    rounded: "{rounded.pill}"
    padding: "18px 30px 18px 26px"
  button-download-hover:
    backgroundColor: "#ffffff"
  button-glass:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.frost}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  button-glass-pressed:
    backgroundColor: "{colors.frost}"
    textColor: "{colors.on-frost}"
  tile:
    backgroundColor: "rgba(255, 255, 255, .1)"
    textColor: "{colors.frost}"
    rounded: "{rounded.tile}"
    size: "64px"
  panel:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.muted-frost}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
  widget:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.frost}"
    rounded: "{rounded.widget}"
    padding: "20px 22px"
  nav-guide-link:
    textColor: "{colors.muted-frost}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  nav-guide-link-active:
    backgroundColor: "{colors.frost}"
    textColor: "{colors.on-frost}"
  chip:
    backgroundColor: "rgba(255, 255, 255, .07)"
    textColor: "{colors.muted-frost}"
    rounded: "{rounded.pill}"
    padding: "6px 11px"
---

# Design System: Tabscape

## Overview

**Creative North Star: "The Window With a Clock In It"**

Tabscape is a TV home screen, not a dashboard. A full-bleed wallpaper owns the page, a huge thin clock sits *behind* the subject of the picture (hills, trees, mountains) via a foreground cut-out layered on top, and everything else is small dark teal glass resting lightly on the scene. The picture and the time are the content; interface is the furniture.

Density is low and quiet. Controls are pills, tiles and soft rounded panels with a single hairline white stroke and a blurred, slightly saturated backdrop, so the wallpaper keeps reading through them. The one solid, light object on any surface is the primary action. Motion is slow and eased: wallpapers crossfade over about a second and the clock rises back into place between the layers.

The homepage extends the extension's own UI (newtab.html / styles.css) rather than inventing a marketing look: same wallpapers, same Oswald clock, same Inter, same glass. Confirmed rejections from the product owner: loud SaaS hype, a heavy or slow page, a developer-tool look, invented social proof.

**Key Characteristics:**
- Three-sheet scene: wallpaper, clock, foreground cut-out, in that z-order.
- Dark teal-ink glass with a 1px white stroke for every element that sits on the picture.
- One solid frost-white object per view: the primary action or the active state.
- Oswald for numerals and headings, Inter for words.
- Slow eased transitions; nothing blinks or badges.

## Colors

A near-monochrome night palette: teal-black ink, translucent teal glass, frosted white, and one warm dusk accent used sparingly.

### Primary
- **Frost** (#f2f6f7): all primary text, and the fill of the one solid action (Download) and of active/pressed states (current nav link, pressed segment, checked box, slider thumb). Text on a frost fill is **On-Frost** (#111111).

### Secondary
- **Dusk Amber** (#e7b383): the warm accent pulled from the Dusk wallpaper. Used only for focus outlines, the search caret, text selection (at 45% alpha) and step numerals. Never a fill for a surface or button.

### Neutral
- **Teal Ink** (#0b1a1d): page background behind the scene, theme-color, scrollbar track.
- **Teal Glass** (rgba 14,26,30 at 50%): default fill for panels, widgets, dock, nav guide, glass buttons. Rises to 72% behind panels on light wallpapers.
- **Strong Glass** (rgba 14,26,30 at 74%): small labels that float without a blurred backdrop (channel tags, tooltips).
- **Hairline Stroke** (white at 13%): the 1px border on every glass object; brightens to 26% on hover.
- **Muted Frost** (rgba 230,240,242 at 74%): secondary copy inside panels and inactive nav/chip text.

### Named Rules
**The One Solid Object Rule.** Only one frost-filled object carries the primary action in a view; every other control is glass. Frost fills elsewhere mean "selected", never "also important".

**The Dusk Is a Spark Rule.** Dusk Amber appears only as a point (caret, outline, numeral, selection), never as an area.

## Typography

**Display Font:** Oswald (variable 200-700, self-hosted woff2, with sans-serif)
**Body Font:** Inter (variable 100-900, self-hosted woff2, with system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** ui-monospace stack, inline code only

**Character:** A tall, condensed, light Oswald gives the clock and headings the look of a TV channel guide; Inter at a slightly heavy 450 keeps small words legible over photographs.

### Hierarchy
- **Display** (Oswald 300, up to 35vh / 44vw, line-height 1, tabular numerals): the clock only. Filled with a top-to-bottom white-to-pale-teal gradient clipped to the glyphs and masked to fade toward its base, matching each wallpaper's fade.
- **Headline** (Oswald 400, clamp 32-50px, 1.08, balanced wrap): one per panel.
- **Title** (Oswald 400, 22px, 1.2): fact terms and step numerals.
- **Hook** (Inter 500, clamp 18-32px, 1.2): the single line that replaces the date above the clock, with a soft dark text-shadow.
- **Body** (Inter 450, 16px, 1.55, pretty wrap): panel copy, max about 46-60ch.
- **Label** (Inter 500-600, 13-14px): buttons, nav, chips, widget headings (600, 13px, 0.02em tracking, muted).
- **Channel Tag** (Oswald 500, 13-14px, 0.12-0.14em tracking, uppercase): the channel number on the tuner and the layer labels in the pulled-apart scene diagram. These name parts of the TV world; they are not section eyebrows.

### Named Rules
**The Numerals Are Oswald Rule.** Any time, count or step number set large uses Oswald with tabular figures; words stay in Inter.

## Layout

The scene is fixed and full-viewport; content scrolls over it in channels, each at least one full viewport tall (100svh) with proximity scroll-snap. Page padding is fluid (clamp 18-40px); channel padding is 96px top and 104px bottom (84 / 88px at 720px and below, 16px sides).

Panels anchor to the bottom of the channel, aligned left, right or centre (480px wide; 620-640px when centred) so the clock and the scene keep the upper two-thirds. The top bar holds the brand left, a centred glass channel guide, and GitHub right; the guide hides below 1100px. A bottom-right tuner (prev / channel name / next) moves to bottom-centre on small screens and hides on the home channel there. Internal gaps step through 8, 12, 16, 20px.

Breakpoints: 1100px (guide hides, widget grid stacks), 720px (tighter padding, smaller tiles, single-column widgets), 420px (dock trims a tile).

## Elevation & Depth

Depth comes from the photograph and from glass, not from stacked cards. Every glass object uses a backdrop blur (16px for small chrome, 20px for panels and widgets) with a 1.2-1.25 saturation lift, plus a large, soft, low-opacity teal-black ambient shadow. Real depth is spatial: the three scene sheets can be turned and spread in 3D (perspective 1800px).

### Shadow Vocabulary
- **Panel ambient** (`box-shadow: 0 20px 60px rgba(0, 10, 12, .28)`): reading panels.
- **Widget ambient** (`box-shadow: 0 16px 44px rgba(0, 10, 12, .26)`): widget cards.
- **Dock ambient** (`box-shadow: 0 14px 40px rgba(0, 10, 12, .3)`): the dock.
- **Action lift** (`box-shadow: 0 10px 30px rgba(0,0,0,.3)`): the large solid download button.
- **Text over picture** (`text-shadow: 0 1px 12-14px rgba(0,0,0,.35-.55)`): any unboxed text on the wallpaper.

### Named Rules
**The Picture Shows Through Rule.** Anything resting on the wallpaper is translucent and blurred, never opaque. Opaque fills are reserved for the one solid action and selected states.

## Shapes

Soft and continuous. Interactive chrome is fully round (pills at 99px, circular icon buttons and slider thumbs); containers use large radii that scale with size (tile 17px, widget 22px, panel 24px, dock 28px; panel drops to 20px on small screens). Small parts use 6-13px (checkbox, inline code, tooltip, mini-dock chip). Borders are always a single 1px hairline. No sharp corners anywhere.

## Components

### Buttons
Calm and tactile.
- **Shape:** full pill (99px).
- **Primary (Download):** frost fill, on-frost text, Inter 600 17-18px, leading download icon, action-lift shadow; hover goes pure white and lifts 2px.
- **Glass:** teal glass, hairline stroke, 16px blur, Inter 500 14px, 10px 16px padding; hover deepens to rgba(30,48,54,.7) with a 26% stroke; active scales to .97; pressed (aria-pressed) flips to frost fill.
- **Focus:** 2px Dusk Amber outline, 3px offset, everywhere.

### Chips
- **Style:** pill, white at 7% fill, hairline stroke, Inter 500 13px, muted text; hover to 16% fill and frost text.
- **Mini-dock list items:** 13px radius, white at 10%, 14px text; a static preview of dock apps.

### Cards / Containers
- **Corner Style:** panel 24px, widget 22px.
- **Background:** teal glass, rising to 72% on light wallpapers.
- **Shadow Strategy:** ambient shadows from Elevation.
- **Border:** 1px hairline stroke.
- **Internal Padding:** panel clamp 22-32px; widget 20px 22px.

### Inputs / Fields
- **Search:** 58px tall pill (29px radius), translucent fill, 18% white stroke, Inter 500 17px, Dusk caret, a muted kbd hint; focus-within raises the stroke to 45% and deepens the fill.
- **Segmented control:** pill track at black 22%, segments in muted text; selected segment frost-filled.
- **Checkbox:** 18px, 6px radius, 1.5px white-50% border; checked fills frost with a dark tick, label strikes through in muted.
- **Range:** 4px white-22% track, 20px frost thumb with a soft shadow.

### Navigation
- **Channel guide:** a centred glass pill holding pill links (Inter 500 14px, muted); hover adds white 8%; the current channel is frost-filled. Hidden below 1100px.
- **Tuner:** a glass pill with circular 34px icon buttons and the channel number in Oswald tracked caps beside the name.

### Dock and Tiles (signature)
The product's own app dock: a glass bar (28px radius, 12px padding/gap) of 64px tiles (17px radius, white 10%, hairline). Tiles lift 4px on hover and show a glass tooltip above. The first tile may widen into the frost-filled primary action.

## Do's and Don'ts

### Do:
- **Do** keep the clock behind the wallpaper's foreground cut-out; it is the signature.
- **Do** put every on-picture element in teal glass (rgba 14,26,30) with a 1px white-13% stroke and a backdrop blur.
- **Do** keep exactly one frost-filled primary action per view.
- **Do** use Oswald for the clock, headings and large numerals; Inter for everything else.
- **Do** use the shared ease (cubic-bezier(.2, .8, .2, 1)) and slow durations (0.3s for hover, about 1s for wallpaper crossfades), and drop motion under prefers-reduced-motion.
- **Do** draw icons as inline stroked SVG (1.8-2.2 stroke, round caps).

### Don't:
- **Don't** use loud SaaS hype styling: gradient CTAs, big feature-card grids, testimonial strips.
- **Don't** add invented social proof (ratings, user counts, logos); none exists.
- **Don't** make it look like a developer tool: no terminal panes or code-editor chrome as decoration.
- **Don't** make it heavy: no framework weight, self-host the two variable fonts, responsive WebP wallpapers.
- **Don't** fill surfaces or buttons with Dusk Amber.
- **Don't** let anything blink, pulse or badge for attention.
