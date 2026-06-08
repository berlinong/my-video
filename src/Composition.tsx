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
      {slides.map((slide, i) => {
        const isLast = i === slides.length - 1;
        const slideDuration = isLast ? 180 - i * SLIDE_STRIDE : SLIDE_DURATION;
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
