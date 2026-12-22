import {
  Bake,
  Cheese,
  Coverage,
  Crust,
  Sauce,
  Size,
  Topping,
} from "@/lib/pizza/config";

export const MODEL_URL = "/models/pizza.glb";

/** Radius of the flat part of a medium pizza, where toppings can lie. */
export const TOPPING_AREA = 1.2;

/** Compared to the medium pizza that is modelled in the file. */
export const SIZE_SCALE: Record<Size, number> = {
  small: 0.8,
  medium: 1,
  large: 1.2,
};

/** Has to match the `base` heights in scripts/generate-pizza-models.mjs. */
export const CRUST_HEIGHT: Record<Crust, number> = {
  thin: 0.045,
  classic: 0.09,
  thick: 0.2,
};

export const SAUCE_COLOR: Record<Sauce, string> = {
  tomato: "#b22a12",
  cream: "#f3e6cb",
  bbq: "#5b2413",
  pesto: "#5f7d2b",
};

/** The cheese layer moves up to cover the sauce, or down to hide under it. */
export const CHEESE_LIFT: Record<Cheese, number> = {
  none: -0.09,
  regular: 0,
  extra: 0.022,
};

/** Multiplies the colours of dough and cheese. */
export const BAKE_TINT: Record<Bake, string> = {
  light: "#ffffff",
  golden: "#fff5e6",
  crispy: "#cdaa86",
};

/** How many pieces lie on a small, a medium and a large pizza. */
export const TOPPING_COUNT: Record<Topping, Record<Size, number>> = {
  ham: { small: 8, medium: 12, large: 17 },
  pepperoni: { small: 8, medium: 12, large: 18 },
  mushrooms: { small: 7, medium: 11, large: 16 },
  peppers: { small: 5, medium: 7, large: 10 },
  onions: { small: 6, medium: 9, large: 13 },
  pineapple: { small: 8, medium: 12, large: 17 },
  tomatoes: { small: 6, medium: 9, large: 13 },
  olives: { small: 9, medium: 14, large: 20 },
  jalapenos: { small: 8, medium: 12, large: 17 },
  basil: { small: 4, medium: 6, large: 9 },
};

export const isOnSide = (x: number, coverage: Coverage) =>
  coverage === "whole" || (coverage === "left" ? x < -0.08 : x > 0.08);
