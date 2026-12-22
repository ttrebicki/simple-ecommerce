import { useFrame, useThree } from "@react-three/fiber";
import { RefObject, useEffect, useMemo, useRef } from "react";
import { InstancedMesh, MathUtils, Matrix4, Object3D } from "three";
import { Coverage, Size, Topping, TOPPING_IDS } from "@/lib/pizza/config";
import { frameTime, keepMoving } from "./animation";
import { isOnSide, TOPPING_AREA, TOPPING_COUNT } from "./constants";
import { IPose } from "./PizzaBase";
import { PLACEMENT } from "./placement";
import { usePizzaModel } from "./usePizzaModel";

const DROP_HEIGHT = 1.4;
const DROP_SECONDS = 0.42;
const REMOVE_SECONDS = 0.18;
const STAGGER_SECONDS = 0.025;

// Reused for all calculations, so nothing is allocated while animating.
const dummy = new Object3D();
const matrix = new Matrix4();

interface IToppingPiecesProps {
  id: Topping;
  coverage?: Coverage;
  size: Size;
  pose: RefObject<IPose>;
  isMotionReduced: boolean;
}

/**
 * All pieces of one topping in a single draw call. Pieces that aren't used are
 * scaled down to zero, so changing the pizza never rebuilds the mesh.
 */
export const ToppingPieces = ({
  id,
  coverage,
  size,
  pose,
  isMotionReduced,
}: IToppingPiecesProps) => {
  const node = usePizzaModel()[id];
  const invalidate = useThree((state) => state.invalidate);
  const mesh = useRef<InstancedMesh>(null);
  const pieces = PLACEMENT[id];

  // Below 0 a piece waits for its turn, at 1 it lies on the pizza.
  const progress = useMemo(() => new Float32Array(pieces.length), [pieces]);
  const isSettled = useRef(false);

  useEffect(() => {
    let order = 0;
    pieces.forEach((piece, i) => {
      const isUsed =
        !!coverage &&
        i < TOPPING_COUNT[id][size] &&
        isOnSide(piece.x, coverage);
      if (isUsed && progress[i] <= 0)
        progress[i] = -(order++ * STAGGER_SECONDS) / DROP_SECONDS;
    });
    isSettled.current = false;
    invalidate();
  }, [coverage, id, invalidate, pieces, progress, size]);

  useFrame((state, delta) => {
    if (!mesh.current || (isSettled.current && !pose.current.isMoving)) return;

    const time = isMotionReduced ? Infinity : frameTime(delta);
    const { scale: pizzaScale, height, cheese } = pose.current;
    const surface =
      height + 0.055 + MathUtils.clamp(cheese, -0.03, 0.02) +
      TOPPING_IDS.indexOf(id) * 0.004;
    let isMoving = false;
    let isVisible = false;

    pieces.forEach((piece, i) => {
      const isUsed =
        !!coverage &&
        i < TOPPING_COUNT[id][size] &&
        isOnSide(piece.x, coverage);
      const before = progress[i];
      const now = isUsed
        ? Math.min(1, before + time / DROP_SECONDS)
        : Math.max(0, Math.min(before, 1) - time / REMOVE_SECONDS);
      progress[i] = now;
      isMoving ||= now !== before;

      const shown = Math.max(now, 0);
      isVisible ||= shown > 0;
      // New pieces fall and speed up on the way. Removed ones shrink in place.
      const drop = isUsed ? DROP_HEIGHT * (1 - shown * shown) : 0;
      const grow = isUsed ? Math.min(1, shown * 5) : shown;

      dummy.position.set(
        piece.x * TOPPING_AREA * pizzaScale,
        surface + drop,
        piece.z * TOPPING_AREA * pizzaScale
      );
      dummy.rotation.set(piece.tiltX, piece.spin, piece.tiltZ);
      dummy.scale.setScalar(piece.scale * grow);
      dummy.updateMatrix();
      // The compressed model has its own transform, which comes first.
      matrix.multiplyMatrices(dummy.matrix, node.matrix);
      mesh.current!.setMatrixAt(i, matrix);
    });

    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.visible = isVisible;
    isSettled.current = !isMoving;
    if (isMoving) keepMoving(state);
  });

  return (
    <instancedMesh
      ref={mesh}
      args={[node.geometry, node.material, pieces.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
      visible={false}
      // Geometry and material belong to the shared model cache.
      dispose={null}
    />
  );
};
