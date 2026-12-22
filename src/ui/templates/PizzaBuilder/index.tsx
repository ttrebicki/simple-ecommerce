"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toastAddedToCart } from "@/lib/helpers/toastAddedToCart";
import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import { useCartStore } from "@/lib/hooks/useCartStore";
import {
  BAKES,
  CHEESES,
  Coverage,
  CRUSTS,
  DEFAULT_PIZZA,
  IPizzaConfig,
  PIZZA_CURRENCY,
  PRESETS,
  SAUCES,
  SIZES,
  Topping,
} from "@/lib/pizza/config";
import {
  PIZZA_NAME,
  PIZZA_PATH,
  pizzaPrice,
  pizzaToCartItem,
  pizzaToQuery,
} from "@/lib/pizza/helpers";
import { Box } from "@/ui/reusable/Box";
import { Button } from "@/ui/reusable/Button";
import { OptionGroup } from "./components/OptionGroup";
import { PizzaPreview } from "./components/PizzaPreview";
import { ToppingPicker } from "./components/ToppingPicker";
import type { ISnapshotHandle } from "./scene/Snapshot";

interface IPizzaBuilderProps {
  initialPizza: IPizzaConfig;
  /** Id of the cart item that is being changed. */
  editedId?: string;
}

export const PizzaBuilder = ({ initialPizza, editedId }: IPizzaBuilderProps) => {
  const router = useRouter();
  const [pizza, setPizza] = useState(initialPizza);
  const { items, add, replace } = useCartStore();
  const snapshot = useRef<ISnapshotHandle>(null);
  const isEditing = !!editedId && items.some(({ id }) => id === editedId);

  const update = useCallback(
    (change: Partial<IPizzaConfig>) =>
      setPizza((current) => ({ ...current, ...change })),
    []
  );

  const changeTopping = (id: Topping, coverage?: Coverage) => {
    const toppings = { ...pizza.toppings };
    if (coverage) toppings[id] = coverage;
    else delete toppings[id];
    update({ toppings });
  };

  // Keeps the pizza in the address, so it survives a refresh and can be shared.
  useEffect(() => {
    const edit = editedId ? `&edit=${encodeURIComponent(editedId)}` : "";
    window.history.replaceState(
      null,
      "",
      `${PIZZA_PATH}?${pizzaToQuery(pizza)}${edit}`
    );
  }, [pizza, editedId]);

  const createItem = () =>
    pizzaToCartItem(pizza, snapshot.current?.capture());

  const handleAdd = () => {
    if (isEditing) {
      replace(editedId, createItem());
      router.push("/cart");
      return;
    }

    add(createItem());
    toastAddedToCart(PIZZA_NAME);
  };

  const handleOrder = () => {
    add(createItem());
    router.push("/cart/buy");
  };

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-6">
      <div className="sticky top-16 z-5 -mx-5 h-[42dvh] min-h-64 bg-page px-5 pb-3 md:top-18 md:mx-0 md:px-0 lg:top-24 lg:h-[clamp(420px,calc(100dvh-16rem),760px)] lg:pb-0">
        <PizzaPreview config={pizza} snapshotRef={snapshot} />
      </div>

      <Box className="gap-8 pt-5 md:pt-7">
        <div className="flex flex-col gap-3">
          <h2 className="text-base tracking-[-0.01em] lg:text-base">
            {"Start with a classic"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(({ label, config }) => (
              <button
                key={label}
                type="button"
                onClick={() =>
                  setPizza({ ...DEFAULT_PIZZA, size: pizza.size, ...config })
                }
                className="min-h-11 rounded-full bg-page px-4 text-sm font-medium tracking-normal transition-colors hover:bg-subtle"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <OptionGroup
          name="size"
          title="Size"
          options={SIZES}
          value={pizza.size}
          onChange={(size) => update({ size })}
          isBasePrice
        />
        <OptionGroup
          name="crust"
          title="Crust"
          options={CRUSTS}
          value={pizza.crust}
          onChange={(crust) => update({ crust })}
        />
        <OptionGroup
          name="sauce"
          title="Sauce"
          options={SAUCES}
          value={pizza.sauce}
          onChange={(sauce) => update({ sauce })}
        />
        <OptionGroup
          name="cheese"
          title="Mozzarella"
          options={CHEESES}
          value={pizza.cheese}
          onChange={(cheese) => update({ cheese })}
        />
        <ToppingPicker value={pizza.toppings} onChange={changeTopping} />
        <OptionGroup
          name="bake"
          title="Bake"
          options={BAKES}
          value={pizza.bake}
          onChange={(bake) => update({ bake })}
        />

        <div className="sticky bottom-0 z-5 -mx-5 flex flex-col gap-3 rounded-b-panel border-t border-line bg-surface px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:-mx-7 md:px-7">
          <div className="flex items-center justify-between gap-4">
            <span>{"Total"}</span>
            <output className="text-[1.375rem] leading-[1.2] font-medium tracking-[-0.025em] md:text-[1.75rem]">
              {friendlyPrice({
                unit_amount: pizzaPrice(pizza),
                currency: PIZZA_CURRENCY,
              })}
            </output>
          </div>
          <div className="flex gap-3">
            {!isEditing && (
              <Button
                onClick={handleOrder}
                className="flex-1 px-3 whitespace-nowrap"
              >
                {"Order now"}
              </Button>
            )}
            <Button
              variant={isEditing ? "contained" : "outlined"}
              onClick={handleAdd}
              className="flex-1 px-3 whitespace-nowrap"
            >
              {isEditing ? "Save changes" : "Add to cart"}
            </Button>
          </div>
        </div>
      </Box>
    </div>
  );
};
