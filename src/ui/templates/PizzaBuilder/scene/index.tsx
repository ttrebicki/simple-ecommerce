"use client";

import { Canvas } from "@react-three/fiber";
import { memo, Ref, Suspense, useEffect, useRef, useSyncExternalStore } from "react";
import { NeutralToneMapping } from "three";
import { IPizzaConfig, TOPPING_IDS } from "@/lib/pizza/config";
import { CAMERA_FOV, CameraRig, CameraView } from "./CameraRig";
import { Lights } from "./Lights";
import { createPose, PizzaBase } from "./PizzaBase";
import { ISnapshotHandle, Snapshot } from "./Snapshot";
import { ToppingPieces } from "./ToppingPieces";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const useReducedMotion = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = matchMedia(MOTION_QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => matchMedia(MOTION_QUERY).matches,
    () => false
  );

/** Mounted together with the model, so it tells when the pizza can be seen. */
const Ready = ({ onReady }: { onReady: () => void }) => {
  useEffect(onReady, [onReady]);
  return null;
};

export interface IPizzaSceneProps {
  config: IPizzaConfig;
  view: CameraView;
  viewKey: number;
  label: string;
  onReady: () => void;
  snapshotRef: Ref<ISnapshotHandle>;
}

const PizzaScene = ({
  config,
  view,
  viewKey,
  label,
  onReady,
  snapshotRef,
}: IPizzaSceneProps) => {
  const isMotionReduced = useReducedMotion();
  const pose = useRef(createPose(config));
  const { toppings, ...base } = config;

  return (
    <Canvas
      // Draws only when something changes, which saves the battery.
      frameloop="demand"
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ fov: CAMERA_FOV, position: [0, 6, 6], near: 0.5, far: 60 }}
      gl={{ toneMapping: NeutralToneMapping, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        // Shadows are only redrawn when `keepMoving` asks for it.
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
      }}
      role="img"
      aria-label={label}
      className="cursor-grab active:cursor-grabbing"
    >
      <CameraRig
        view={view}
        viewKey={viewKey}
        isMotionReduced={isMotionReduced}
      />
      <Suspense fallback={null}>
        <Lights />
        <PizzaBase {...base} pose={pose} />
        {TOPPING_IDS.map((id) => (
          <ToppingPieces
            key={id}
            id={id}
            coverage={toppings[id]}
            size={config.size}
            pose={pose}
            isMotionReduced={isMotionReduced}
          />
        ))}
        <Snapshot ref={snapshotRef} />
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
};

export default memo(PizzaScene);
