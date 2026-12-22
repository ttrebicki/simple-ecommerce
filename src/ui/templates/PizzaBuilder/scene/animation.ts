import { RootState } from "@react-three/fiber";
import { Color, MathUtils } from "three";

/** After a pause the first frame can report seconds, which would skip the animation. */
export const frameTime = (delta: number) => Math.min(delta, 1 / 30);

/**
 * The scene only renders on demand. While something moves, this asks for one
 * more frame and for fresh shadows, which are otherwise kept from before.
 */
export const keepMoving = ({ gl, invalidate }: RootState) => {
  gl.shadowMap.needsUpdate = true;
  invalidate();
};

const PRECISION = 0.0005;
const SPEED = 9;

/** Moves a value smoothly towards its target and lands on it exactly. */
export const approach = (value: number, target: number, delta: number) => {
  const next = MathUtils.damp(value, target, SPEED, delta);
  return Math.abs(next - target) < PRECISION ? target : next;
};

/** Same for colours. Returns true while the colour is still changing. */
export const approachColor = (color: Color, target: Color, delta: number) => {
  if (color.equals(target)) return false;

  color.lerp(target, 1 - Math.exp(-SPEED * delta));
  const distance =
    Math.abs(color.r - target.r) +
    Math.abs(color.g - target.g) +
    Math.abs(color.b - target.b);
  if (distance < PRECISION) color.copy(target);

  return true;
};
