import { Environment, Lightformer } from "@react-three/drei";

const SHADOW_AREA = 2.8;

/**
 * A warm key light with shadows and soft panels for reflections. The panels are
 * rendered once into a small environment map, so no HDR file is downloaded.
 */
export const Lights = () => (
  <>
    <directionalLight
      castShadow
      position={[-3.2, 5.5, 2.4]}
      intensity={2.6}
      color="#fff1dc"
      shadow-mapSize={[1024, 1024]}
      shadow-normalBias={0.012}
      shadow-radius={3}
    >
      <orthographicCamera
        attach="shadow-camera"
        args={[-SHADOW_AREA, SHADOW_AREA, SHADOW_AREA, -SHADOW_AREA, 1, 14]}
      />
    </directionalLight>
    <Environment resolution={128} frames={1} environmentIntensity={0.75}>
      <color attach="background" args={["#a39a8e"]} />
      <Lightformer
        position={[0, 6, 0]}
        rotation-x={Math.PI / 2}
        scale={[7, 7, 1]}
        intensity={1.8}
      />
      <Lightformer position={[-6, 2, 3]} scale={[5, 3, 1]} intensity={2.4} />
      <Lightformer
        position={[6, 2, -2]}
        scale={[4, 3, 1]}
        intensity={1.2}
        color="#ffdcae"
      />
    </Environment>
  </>
);
