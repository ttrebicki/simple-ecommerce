import { useFrame, useThree } from "@react-three/fiber";
import { RefObject, useEffect, useMemo, useRef } from "react";
import { Color, Group } from "three";
import { IPizzaConfig } from "@/lib/pizza/config";
import { approach, approachColor, frameTime, keepMoving } from "./animation";
import {
  BAKE_TINT,
  CHEESE_LIFT,
  CRUST_HEIGHT,
  SAUCE_COLOR,
  SIZE_SCALE,
} from "./constants";
import { usePizzaModel } from "./usePizzaModel";

/** The current shape of the pizza, shared with the toppings that lie on it. */
export interface IPose {
  scale: number;
  height: number;
  cheese: number;
  isMoving: boolean;
}

export const createPose = ({ size, crust, cheese }: IPizzaConfig): IPose => ({
  scale: SIZE_SCALE[size],
  height: CRUST_HEIGHT[crust],
  cheese: CHEESE_LIFT[cheese],
  isMoving: false,
});

interface IPizzaBaseProps
  extends Pick<
    IPizzaConfig,
    "size" | "crust" | "sauce" | "cheese" | "bake"
  > {
  pose: RefObject<IPose>;
}

/** Board, dough, sauce and cheese. */
export const PizzaBase = ({
  size,
  crust,
  sauce,
  cheese,
  bake,
  pose,
}: IPizzaBaseProps) => {
  const model = usePizzaModel();
  const invalidate = useThree((state) => state.invalidate);
  const pizza = useRef<Group>(null);
  const filling = useRef<Group>(null);
  const cheeseLayer = useRef<Group>(null);
  const isFirstFrame = useRef(true);

  const target = useMemo(
    () => ({
      sauce: new Color(SAUCE_COLOR[sauce]),
      bake: new Color(BAKE_TINT[bake]),
    }),
    [sauce, bake]
  );

  useEffect(() => {
    invalidate();
  }, [invalidate, size, crust, sauce, cheese, bake]);

  useFrame((state, delta) => {
    if (!pizza.current || !filling.current || !cheeseLayer.current) return;

    const time = isFirstFrame.current ? Infinity : frameTime(delta);
    const current = pose.current;
    const next = {
      scale: approach(current.scale, SIZE_SCALE[size], time),
      height: approach(current.height, CRUST_HEIGHT[crust], time),
      cheese: approach(current.cheese, CHEESE_LIFT[cheese], time),
    };
    const influences = model.dough.morphTargetInfluences ?? [];
    const targets = model.dough.morphTargetDictionary ?? {};
    let isMoving =
      isFirstFrame.current ||
      next.scale !== current.scale ||
      next.height !== current.height ||
      next.cheese !== current.cheese;

    for (const [name, index] of Object.entries(targets)) {
      const before = influences[index];
      influences[index] = approach(before, name === crust ? 1 : 0, time);
      isMoving = influences[index] !== before || isMoving;
    }

    isMoving =
      approachColor(model.sauce.material.color, target.sauce, time) || isMoving;
    isMoving =
      approachColor(model.cheese.material.color, target.bake, time) || isMoving;
    isMoving =
      approachColor(model.dough.material.color, target.bake, time) || isMoving;

    Object.assign(current, next, { isMoving });
    pizza.current.scale.set(next.scale, 1, next.scale);
    filling.current.position.y = next.height;
    cheeseLayer.current.position.y = next.cheese;

    isFirstFrame.current = false;
    if (isMoving) keepMoving(state);
  });

  useEffect(() => {
    const { board, dough, sauce, cheese } = model;

    for (const mesh of [board, dough, sauce, cheese]) {
      mesh.receiveShadow = true;
      mesh.castShadow = mesh === dough || mesh === board;
    }
    invalidate();
  }, [model, invalidate]);

  return (
    <>
      <primitive object={model.board} />
      <group ref={pizza}>
        <primitive object={model.dough} />
        <group ref={filling}>
          <primitive object={model.sauce} />
          <group ref={cheeseLayer}>
            <primitive object={model.cheese} />
          </group>
        </group>
      </group>
    </>
  );
};
