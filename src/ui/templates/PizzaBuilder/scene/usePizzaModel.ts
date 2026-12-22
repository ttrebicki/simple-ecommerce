import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial } from "three";
import { Topping } from "@/lib/pizza/config";
import { MODEL_URL } from "./constants";

type ModelName = "board" | "dough" | "sauce" | "cheese" | Topping;

export type PizzaMesh = Mesh & { material: MeshStandardMaterial };

/** The file is compressed with Meshopt, so the heavier Draco decoder is off. */
export const usePizzaModel = () =>
  useGLTF(MODEL_URL, false, true).nodes as unknown as Record<
    ModelName,
    PizzaMesh
  >;
