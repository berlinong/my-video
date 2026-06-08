# Slideshow Animation Design

**Date:** 2026-06-08  
**Project:** Remotion video (`my-video`)  
**Type:** Photo/Portfolio slideshow with Ken Burns effect

---

## Overview

A 30-second Remotion video composition showing 5 photo slides with cinematic Ken Burns animation (slow zoom + pan) and crossfade transitions between slides.

---

## Composition Settings

| Property | Value |
|---|---|
| Width | 1280 |
| Height | 720 |
| FPS | 30 |
| Total frames | 180 (30 seconds) |
| Composition ID | `MyComp` |

---

## Timing

- **5 slides**, each lasting **42 frames (~1.4s)** of unique display time
- **Crossfade overlap:** 15 frames between each slide
- **Effective slide duration:** 42 frames visible + 15 frame fade-out that overlaps with next slide's 15 frame fade-in
- Full sequence: slide starts every ~33 frames, staggered to produce smooth 30-second total

> Exact calculation: with 5 slides and 4 crossfades of 15 frames each, each slide occupies `(180 - 4×15) / 5 + 15 = 27 + 15 = 42` frames of screen time, starting at frames 0, 27, 54, 81, 108.

---

## Per-Slide Animation (Ken Burns)

Each slide renders as an `<AbsoluteFill>` with a background image. The following are applied via `interpolate`:

| Property | Start | End | Easing |
|---|---|---|---|
| `scale` | 1.0 | 1.15 | linear |
| `translateX` | 0% | ±2% (alternates per slide) | linear |
| `opacity` (fade in) | 0 → 1 | first 15 frames | linear |
| `opacity` (fade out) | 1 → 0 | last 15 frames | linear |

Pan direction alternates: odd slides pan left-to-right, even slides pan right-to-left.

---

## Data Shape

Slides are defined as a static array in `src/Composition.tsx`:

```ts
const slides = [
  { src: "./img/photo1.jpg", panDirection: "left" },
  { src: "./img/photo2.jpg", panDirection: "right" },
  { src: "./img/photo3.jpg", panDirection: "left" },
  { src: "./img/photo4.jpg", panDirection: "right" },
  { src: "./img/photo5.jpg", panDirection: "left" },
];
```

Images are placed in `public/img/` and served as Remotion static assets.

---

## File Structure

```
src/
  Composition.tsx   — slideshow component (all logic here)
  Root.tsx          — registers composition (existing, update durationInFrames to 180)
  index.ts          — entry point (unchanged)
public/
  img/
    photo1.jpg      — placeholder; user replaces with real images
    photo2.jpg
    photo3.jpg
    photo4.jpg
    photo5.jpg
```

---

## Component Architecture

**`MyComposition`** (in `src/Composition.tsx`):
- Renders one `<Slide>` per entry in `slides[]`
- Each `<Slide>` is wrapped in `<AbsoluteFill>` and uses `useCurrentFrame` + `interpolate` for Ken Burns and opacity
- Slides are layered: all rendered simultaneously, opacity handles visibility
- No external packages beyond `remotion` core

**`Slide` (local component in same file)**:
- Props: `src`, `panDirection`, `startFrame`, `slideDuration`, `fadeDuration`
- Reads `useCurrentFrame()` and computes local frame = `frame - startFrame`
- Clamps opacity to [0,1] so slides outside their window are invisible

---

## No Error Handling Needed

- Images are static assets bundled at render time — missing images fail at render, not silently
- Frame math uses `clamp` option in `interpolate` — no out-of-range values possible
