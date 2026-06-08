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
