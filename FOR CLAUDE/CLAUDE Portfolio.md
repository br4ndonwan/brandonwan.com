# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Brandon Wan's personal portfolio — a static multi-page site deployed on Vercel. No build step, no framework. Every page is a self-contained `.html` file with all CSS and JS inline inside it.

## Deployment

Deployed automatically via Vercel (project: `brandonwan`). **Never deploy unless the user explicitly says "deploy" in that message.**

Preview locally by opening any `.html` file directly in a browser, or with any static file server (e.g. `npx serve .`).

## Image compression

```bash
node compress.js
```

Uses `sharp` to batch-compress all PNGs/JPGs in `VIDEO ASSETS/`, `UI IMGS/`, `Posters/`, `Experimental/`, `Social Media/`, `NAV/`, `ABOUT/`, `Devices/`, and root-level images. Max dimension 2400px. Only overwrites if the output is smaller.

## Page structure

| File | Purpose |
|---|---|
| `index.html` | Homepage — project card grid |
| `foodstash.html` | FoodStash case study |
| `mec.html` | MEC case study (redirects to index.html — in progress) |
| `about.html` | About page |
| `devices.html` | Interactive device timeline — the most JS-heavy page |
| `playground.html` | Experimental/misc |
| `posters.html` | Poster gallery |

## Typography & design tokens

- **Primary font**: Geist (400/500/600), loaded from local `fonts/` via `@font-face`
- **Secondary font**: Homemade Apple (`FONT/HomemadeApple-Regular.ttf`) — used on `about.html`
- **Background**: `#FFFFFF`; **Text**: `#1a1a1a` / `#848484` (muted); **Surface**: `#F7F7F7`
- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` for most UI transitions; `cubic-bezier(0.32, 0.72, 0, 1)` for device expand
- **Letter-spacing**: `-0.02em` on case study pages (Helvetica Neue body)

## Page transitions

All pages share a `#page-overlay` div (fixed, `z-index: 9990`) that fades out on load, giving a cross-page transition feel. Navigation links fade the overlay in before `location.href` changes.

## devices.html architecture

The most complex page. Key concepts:

- **Strip**: a horizontally scrollable `.strip` div (CSS `transform: translateX`) containing `.device-slot` elements, navigated by wheel, touch, and keyboard.
- **Overview ↔ Expanded states**: `stage.is-expanded` class toggles the expanded view. `expandDevice(idx)` / `collapseDevice()` handle transitions.
- **`computeExpandTransform(slot)`**: calculates scale + translate to center a device at 54% viewport height / 46% width, returns `{ tx, ty, scale, deviceLeftEdge, deviceBottomEdge }`. All call sites must destructure `deviceBottomEdge` for story panel positioning.
- **Story panel**: `.story-panel` is dynamically positioned in JS via `storyPanel.style.top = deviceBottomEdge + 20 + 'px'`. Each device has a `.story-entry` that fades in when expanded.
- **Year label**: `#year-label` shows `20` + `<span id="year-suffix">` (last 2 digits). Updated via `rollYear(idx)` / `snapYear(idx)` — simple `textContent` swap, no animation.
- **Progress bar**: `#progress-fill` width tracks horizontal scroll position (0–100%).
- **Touch**: axis-locked per gesture (locked once after 6px threshold). `document.addEventListener('touchmove', e => e.preventDefault(), { passive: false })` prevents iOS scroll hijacking.
- **`mouseX`**: tracked via a `mousemove` listener on `.stage`. Required by `getDeviceColumn()` — never remove this listener or `let mouseX = -1` declaration, as its absence causes a silent `ReferenceError` that kills the entire wheel handler.

## Asset organization

- `VIDEO ASSETS/` — MP4s for case study pages (FoodStash, MEC)
- `UI IMGS/` — UI demo videos/images used on the homepage grid
- `Devices/` — device PNG images used in `devices.html`
- `NAV/` — nav icons
- `ABOUT/` — about page photos
- `fonts/` — Geist woff2 files
- `FONT/` — Homemade Apple ttf
