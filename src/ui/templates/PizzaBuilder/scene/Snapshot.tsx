import { useThree } from "@react-three/fiber";
import { Ref, useImperativeHandle } from "react";
import { PerspectiveCamera } from "three";

export interface ISnapshotHandle {
  /** Takes a small picture of the pizza from above, for the cart. */
  capture: () => string | undefined;
}

const PICTURE_SIZE = 224;

export const Snapshot = ({ ref }: { ref: Ref<ISnapshotHandle> }) => {
  const get = useThree((state) => state.get);

  useImperativeHandle(
    ref,
    () => ({
      capture: () => {
        const { gl, scene, invalidate } = get();
        const { width, height } = gl.domElement;
        const picture = document.createElement("canvas");
        const context = picture.getContext("2d");
        const edge = Math.min(width, height);
        const camera = new PerspectiveCamera(30, width / height, 0.1, 50);

        if (!context || !edge) return;

        // Keeps the board in the square, whatever shape the canvas has.
        camera.position.set(0, 7.6 * Math.max(1, height / width), 0.01);
        camera.lookAt(0, 0, 0);
        picture.width = PICTURE_SIZE;
        picture.height = PICTURE_SIZE;

        // The canvas has to be copied in the same tick it was drawn.
        gl.render(scene, camera);
        context.drawImage(
          gl.domElement,
          (width - edge) / 2,
          (height - edge) / 2,
          edge,
          edge,
          0,
          0,
          PICTURE_SIZE,
          PICTURE_SIZE
        );
        invalidate();

        return picture.toDataURL("image/webp", 0.8);
      },
    }),
    [get]
  );

  return null;
};
