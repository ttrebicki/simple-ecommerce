import Stripe from "stripe";
import { ICheckoutBody } from "../validators/checkout";

/** Prices never come from the browser, only the id of a price in Stripe. */
export const toLineItems = (
  items: ICheckoutBody["items"]
): Stripe.Checkout.SessionCreateParams.LineItem[] =>
  items.map(({ priceId, quantity }) => ({ price: priceId, quantity }));
