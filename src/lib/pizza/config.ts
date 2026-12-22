import { z } from "zod";

/**
 * The single source of truth for the pizza builder. The page, the 3D scene, the
 * cart and the server all read options and prices from here.
 * Prices are in øre, like in Stripe.
 */
export const PIZZA_CURRENCY = "dkk";

interface IOption {
  label: string;
  hint?: string;
  price: number;
}

const options = <T extends string>(map: Record<T, IOption>) => map;

export const SIZES = options({
  small: { label: "Small", hint: "26 cm", price: 11000 },
  medium: { label: "Medium", hint: "32 cm", price: 14000 },
  large: { label: "Large", hint: "38 cm", price: 18000 },
});

export const CRUSTS = options({
  thin: { label: "Thin", hint: "Crispy", price: 0 },
  classic: { label: "Classic", hint: "Neapolitan", price: 0 },
  thick: { label: "Thick", hint: "Pan style", price: 1500 },
});

export const SAUCES = options({
  tomato: { label: "Tomato", price: 0 },
  cream: { label: "Cream", price: 0 },
  bbq: { label: "BBQ", price: 0 },
  pesto: { label: "Pesto", price: 1000 },
});

export const CHEESES = options({
  none: { label: "No cheese", price: 0 },
  regular: { label: "Regular", price: 0 },
  extra: { label: "Extra", price: 1500 },
});

export const BAKES = options({
  light: { label: "Light", price: 0 },
  golden: { label: "Golden", price: 0 },
  crispy: { label: "Well done", price: 0 },
});

/** In the order they are put on the pizza, from the bottom up. */
export const TOPPINGS = options({
  ham: { label: "Ham", price: 2000 },
  pepperoni: { label: "Pepperoni", price: 2000 },
  mushrooms: { label: "Mushrooms", price: 1500 },
  peppers: { label: "Green pepper", price: 1500 },
  onions: { label: "Red onion", price: 1000 },
  pineapple: { label: "Pineapple", price: 1500 },
  tomatoes: { label: "Cherry tomatoes", price: 1500 },
  olives: { label: "Black olives", price: 1500 },
  jalapenos: { label: "Jalapeños", price: 1500 },
  basil: { label: "Fresh basil", price: 1000 },
});

export const COVERAGES = {
  left: "Left half",
  whole: "Whole",
  right: "Right half",
} as const;

export type Size = keyof typeof SIZES;
export type Crust = keyof typeof CRUSTS;
export type Sauce = keyof typeof SAUCES;
export type Cheese = keyof typeof CHEESES;
export type Bake = keyof typeof BAKES;
export type Topping = keyof typeof TOPPINGS;
export type Coverage = keyof typeof COVERAGES;

export const keysOf = <T extends string>(map: Record<T, unknown>) =>
  Object.keys(map) as [T, ...T[]];

export const TOPPING_IDS = keysOf(TOPPINGS);

export const pizzaConfigSchema = z.object({
  size: z.enum(keysOf(SIZES)),
  crust: z.enum(keysOf(CRUSTS)),
  sauce: z.enum(keysOf(SAUCES)),
  cheese: z.enum(keysOf(CHEESES)),
  bake: z.enum(keysOf(BAKES)),
  toppings: z.partialRecord(z.enum(TOPPING_IDS), z.enum(keysOf(COVERAGES))),
});

export type IPizzaConfig = z.infer<typeof pizzaConfigSchema>;

export const DEFAULT_PIZZA: IPizzaConfig = {
  size: "medium",
  crust: "classic",
  sauce: "tomato",
  cheese: "regular",
  bake: "golden",
  toppings: { tomatoes: "whole", basil: "whole" },
};

export const PRESETS: { label: string; config: Partial<IPizzaConfig> }[] = [
  { label: "Margherita", config: { toppings: DEFAULT_PIZZA.toppings } },
  { label: "Pepperoni", config: { toppings: { pepperoni: "whole" } } },
  {
    label: "Capricciosa",
    config: {
      toppings: {
        ham: "whole",
        mushrooms: "whole",
        olives: "whole",
        basil: "whole",
      },
    },
  },
  {
    label: "Hawaiian",
    config: { toppings: { ham: "whole", pineapple: "whole" } },
  },
  {
    label: "Veggie",
    config: {
      sauce: "pesto",
      toppings: {
        mushrooms: "whole",
        peppers: "whole",
        onions: "whole",
        tomatoes: "whole",
      },
    },
  },
];
