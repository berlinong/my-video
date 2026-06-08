# Slideshow Animation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 30-second photo slideshow Remotion video with Ken Burns (zoom + pan) animation and crossfade transitions across 5 slides.

**Architecture:** All slideshow logic lives in `src/Composition.tsx` as two components: a `Slide` component that handles per-slide Ken Burns animation and opacity fading, and `MyComposition` that layers all 5 slides simultaneously using staggered `startFrame` values. Slides are layered via `<AbsoluteFill>` — opacity drives visibility.

**Tech Stack:** Remotion 4.0.473, React 19, TypeScript — no additional packages needed.

---

## File Map

| File | Action | Purpose |
|---|---|---|
| `src/Composition.tsx` | Modify | Full slideshow implementation |
| `src/Root.tsx` | Modify | Update `durationInFrames` from 60 → 180 |
| `public/img/photo1.jpg` … `photo5.jpg` | Create | Placeholder images (user replaces) |

---

## Timing Constants

```
FADE_DURATION = 15 frames
SLIDE_STRIDE  = 27 frames  (= (180 - 4×15) / 5 = 27)
SLIDE_DURATION = 42 frames (= SLIDE_STRIDE + FADE_DURATION)
startFrames = [0, 27, 54, 81, 108]
Total = 108 + 42 = 150 ... but last slide fades out at 150, not 180
```

> Note: last slide ends at frame 150. Frames 150–180 are black. If you want the last slide to hold until 180, set `SLIDE_DURATION = 72` for the last slide only, or set total duration to 150. We use 180 to leave a clean tail; adjust in Task 3 if preferred.

---

## Task 1: Add placeholder images

**Files:**
- Create: `public/img/photo1.jpg` … `photo5.jpg`

- [ ] **Step 1: Create the public/img directory and add placeholder images**

Run in the project root:

```bash
mkdir -p public/img
```

Then download 5 free placeholder images from Unsplash (or copy your own JPEGs). Each should be at least 1280×720. If you want quick placeholders, run:

```bash
curl -Lo public/img/photo1.jpg "https://picsum.photos/seed/1/1280/720"
curl -Lo public/img/photo2.jpg "https://picsum.photos/seed/2/1280/720"
curl -Lo public/img/photo3.jpg "https://picsum.photos/seed/3/1280/720"
curl -Lo public/img/photo4.jpg "https://picsum.photos/seed/4/1280/720"
curl -Lo public/img/photo5.jpg "https://picsum.photos/seed/5/1280/720"
```

Expected: `public/img/` contains 5 JPEG files.

- [ ] **Step 2: Commit**

```bash
git add public/img/
git commit -m "feat: add placeholder slide images"
```

---

## Task 2: Update Root.tsx composition duration

**Files:**
- Modify: `src/Root.tsx`

- [ ] **Step 1: Update durationInFrames to 180**

Replace the `<Composition>` block in `src/Root.tsx`:

```tsx
import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MyComp"
        component={MyComposition}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/Root.tsx
git commit -m "feat: set composition duration to 180 frames (30s)"
```

---

## Task 3: Implement the Slide component

**Files:**
- Modify: `src/Composition.tsx`

- [ ] **Step 1: Write the Slide component**

Replace the entire contents of `src/Composition.tsx` with:

```tsx
import { AbsoluteFill, interpolate, useCurrentFrame, staticFile } from "remotion";

const FADE_DURATION = 15;

type PanDirection = "left" | "right";

interface SlideProps {
  src: string;
  panDirection: PanDirection;
  startFrame: number;
  slideDuration: number;
}

const Slide: React.FC<SlideProps> = ({ src, panDirection, startFrame, slideDuration }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;

  const opacity = interpolate(
    localFrame,
    [0, FADE_DURATION, slideDuration - FADE_DURATION, slideDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const scale = interpolate(
    localFrame,
    [0, slideDuration],
    [1.0, 1.15],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const panPixels = interpolate(
    localFrame,
    [0, slideDuration],
    [0, panDirection === "left" ? 25 : -25],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translateX(${panPixels}px)`,
          backgroundImage: `url(${staticFile(src)})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
    </AbsoluteFill>
  );
};

export const MyComposition: React.FC = () => {
  return null;
};
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/Composition.tsx
git commit -m "feat: add Slide component with Ken Burns animation"
```

---

## Task 4: Implement MyComposition with 5 slides

**Files:**
- Modify: `src/Composition.tsx`

- [ ] **Step 1: Replace MyComposition with the full slideshow**

Replace only the `MyComposition` export at the bottom of `src/Composition.tsx` (keep the `Slide` component and everything above it unchanged):

```tsx
const SLIDE_STRIDE = 27;
const SLIDE_DURATION = 42;

type SlideData = {
  src: string;
  panDirection: PanDirection;
};

const slides: SlideData[] = [
  { src: "img/photo1.jpg", panDirection: "left" },
  { src: "img/photo2.jpg", panDirection: "right" },
  { src: "img/photo3.jpg", panDirection: "left" },
  { src: "img/photo4.jpg", panDirection: "right" },
  { src: "img/photo5.jpg", panDirection: "left" },
];

export const MyComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {slides.map((slide, i) => (
        <Slide
          key={slide.src}
          src={slide.src}
          panDirection={slide.panDirection}
          startFrame={i * SLIDE_STRIDE}
          slideDuration={SLIDE_DURATION}
        />
      ))}
    </AbsoluteFill>
  );
};
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Open Remotion Studio and preview**

```bash
npm run dev
```

Open the printed localhost URL in your browser. Select `MyComp`. Scrub through the timeline — you should see:
- Frame 0: photo1 fading in
- Frame 15–27: photo1 fully visible, zooming slowly
- Frame 27–42: photo1 fading out while photo2 fades in
- Frame 42+: photo2 alone, zooming
- Pattern repeats for photos 3, 4, 5
- Frame 150–180: black (tail)

- [ ] **Step 4: Commit**

```bash
git add src/Composition.tsx
git commit -m "feat: implement 5-slide Ken Burns slideshow"
```

---

## Task 5: (Optional) Adjust tail — make last slide hold to frame 180

Skip this task if the black tail at frames 150–180 is acceptable.

**Files:**
- Modify: `src/Composition.tsx`

- [ ] **Step 1: Extend last slide duration**

Change the `SLIDE_DURATION` constant usage for the last slide only. Replace the `slides.map` in `MyComposition`:

```tsx
export const MyComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {slides.map((slide, i) => {
        const isLast = i === slides.length - 1;
        const slideDuration = isLast
          ? 180 - i * SLIDE_STRIDE
          : SLIDE_DURATION;
        return (
          <Slide
            key={slide.src}
            src={slide.src}
            panDirection={slide.panDirection}
            startFrame={i * SLIDE_STRIDE}
            slideDuration={slideDuration}
          />
        );
      })}
    </AbsoluteFill>
  );
};
```

- [ ] **Step 2: Verify in Remotion Studio**

```bash
npm run dev
```

Scrub to frame 179 — photo5 should still be visible (no black tail).

- [ ] **Step 3: Commit**

```bash
git add src/Composition.tsx
git commit -m "feat: extend last slide to fill full 30s duration"
```
