import { CameraControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

export type CameraView = "angle" | "top";

export const CAMERA_FOV = 30;
const BOARD_WIDTH = 4.75;
// From 0 (straight down) to 90 degrees (level with the table).
const POLAR_ANGLE: Record<CameraView, number> = { angle: 0.82, top: 0.02 };

interface ICameraRigProps {
  view: CameraView;
  /** Changes each time a view is picked, even when it's the same one again. */
  viewKey: number;
  isMotionReduced: boolean;
}

export const CameraRig = ({
  view,
  viewKey,
  isMotionReduced,
}: ICameraRigProps) => {
  const controls = useRef<CameraControls>(null);
  const canvas = useThree((state) => state.gl.domElement);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const isPlaced = useRef(false);

  useEffect(() => {
    // Steps back until the whole board fits, also on narrow screens.
    const visible = 2 * Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180);
    const fit = view === "top" ? 1 : 0.8;
    const distance =
      BOARD_WIDTH * Math.max(1 / aspect, fit) * (1 / visible) + 0.4;
    const isAnimated = isPlaced.current && !isMotionReduced;

    controls.current?.dollyTo(distance, isAnimated);
    controls.current?.rotateTo(0, POLAR_ANGLE[view], isAnimated);
    isPlaced.current = true;
  }, [aspect, isMotionReduced, view, viewKey]);

  useEffect(() => {
    if (!controls.current) return;

    // The wheel and vertical swipes keep scrolling the page.
    const { mouseButtons, touches } = controls.current;
    mouseButtons.wheel = 0;
    mouseButtons.right = 0;
    touches.two = 0;
    touches.three = 0;
    canvas.style.touchAction = "pan-y";
  }, [canvas]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minPolarAngle={0}
      maxPolarAngle={1.35}
      smoothTime={0.3}
      draggingSmoothTime={0.08}
    />
  );
};
