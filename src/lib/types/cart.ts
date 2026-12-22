import { IPizzaConfig } from "../pizza/config";
import { IFormattedStripeProduct } from "./stripe";

export interface ICartProduct
  extends Pick<IFormattedStripeProduct, "id" | "name" | "images" | "prices"> {
  quantity: number;
  /** Only for pizzas from the builder. They have no product in Stripe. */
  pizza?: IPizzaConfig;
}

export interface ICartState {
  items: ICartProduct[];
  add: (item: ICartProduct) => void;
  decrement: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export interface IPersistedCartState extends ICartState {
  /** Swaps an item for its edited version and keeps the quantity. */
  replace: (id: string, item: ICartProduct) => void;
}
