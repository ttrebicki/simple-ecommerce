import { ICartProduct } from "../types/cart";
import {
  BAKES,
  CHEESES,
  COVERAGES,
  Coverage,
  CRUSTS,
  DEFAULT_PIZZA,
  IPizzaConfig,
  PIZZA_CURRENCY,
  pizzaConfigSchema,
  SAUCES,
  SIZES,
  Topping,
  TOPPING_IDS,
  TOPPINGS,
} from "./config";

export const PIZZA_PATH = "/pizza-builder";
export const PIZZA_NAME = "Custom pizza";

/** Half a pizza of a topping costs half of its price. */
export const toppingPrice = (topping: Topping, coverage: Coverage = "whole") =>
  TOPPINGS[topping].price / (coverage === "whole" ? 1 : 2);

/** Returns the price in øre. The server calls it too, so it can't be forged. */
export const pizzaPrice = (config: IPizzaConfig) =>
  SIZES[config.size].price +
  CRUSTS[config.crust].price +
  SAUCES[config.sauce].price +
  CHEESES[config.cheese].price +
  BAKES[config.bake].price +
  TOPPING_IDS.reduce((sum, id) => {
    const coverage = config.toppings[id];
    return sum + (coverage ? toppingPrice(id, coverage) : 0);
  }, 0);

export const describePizza = (config: IPizzaConfig) => {
  const cheese = {
    none: "no cheese",
    regular: "mozzarella",
    extra: "extra mozzarella",
  }[config.cheese];
  const toppings = TOPPING_IDS.flatMap((id) => {
    const coverage = config.toppings[id];
    if (!coverage) return [];

    const label = TOPPINGS[id].label.toLowerCase();
    return coverage === "whole"
      ? label
      : `${label} (${COVERAGES[coverage].toLowerCase()})`;
  });

  return [
    `${SIZES[config.size].label} ${SIZES[config.size].hint}`,
    `${CRUSTS[config.crust].label.toLowerCase()} crust`,
    `${SAUCES[config.sauce].label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())} sauce`,
    cheese,
    ...toppings,
    ...(config.bake === "golden"
      ? []
      : [`${BAKES[config.bake].label.toLowerCase()} bake`]),
  ].join(", ");
};

/**
 * Turns a pizza into a query string. Toppings keep a fixed order, so the same
 * pizza always gives the same text. It is also used as the cart item id.
 */
export const pizzaToQuery = ({ toppings, ...config }: IPizzaConfig) =>
  new URLSearchParams({
    size: config.size,
    crust: config.crust,
    sauce: config.sauce,
    cheese: config.cheese,
    bake: config.bake,
    toppings: TOPPING_IDS.flatMap((id) => {
      const coverage = toppings[id];
      if (!coverage) return [];
      return coverage === "whole" ? id : `${id}.${coverage}`;
    }).join("_"),
  }).toString();

type Query = Record<string, string | string[] | undefined>;

/** Reads a pizza from the URL. Anything missing or unknown becomes the default. */
export const pizzaFromQuery = (query: Query): IPizzaConfig => {
  const { toppings, ...rest } = query;
  const { shape } = pizzaConfigSchema;
  const read = <K extends keyof typeof shape>(key: K, value: unknown) => {
    const result = shape[key].safeParse(value);
    return (result.success ? result.data : DEFAULT_PIZZA[key]) as IPizzaConfig[K];
  };

  return {
    size: read("size", rest.size),
    crust: read("crust", rest.crust),
    sauce: read("sauce", rest.sauce),
    cheese: read("cheese", rest.cheese),
    bake: read("bake", rest.bake),
    toppings: read(
      "toppings",
      typeof toppings === "string"
        ? Object.fromEntries(
            toppings
              .split("_")
              .filter(Boolean)
              .map((entry) => {
                const [id, coverage = "whole"] = entry.split(".");
                return [id, coverage];
              })
          )
        : undefined
    ),
  };
};

export const pizzaToCartItem = (
  pizza: IPizzaConfig,
  image?: string
): ICartProduct => {
  const id = `pizza?${pizzaToQuery(pizza)}`;

  return {
    id,
    name: PIZZA_NAME,
    images: image ? [image] : [],
    prices: [{ id, currency: PIZZA_CURRENCY, unit_amount: pizzaPrice(pizza) }],
    quantity: 1,
    pizza,
  };
};

/** Where a cart item leads: back to the builder for a pizza, else to its page. */
export const cartItemHref = ({ id, pizza }: ICartProduct) =>
  pizza
    ? `${PIZZA_PATH}?${pizzaToQuery(pizza)}&edit=${encodeURIComponent(id)}`
    : `/product/${id}`;
