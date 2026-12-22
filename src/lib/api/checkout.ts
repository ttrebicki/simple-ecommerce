import Stripe from "stripe";
import { PIZZA_CURRENCY } from "../pizza/config";
import { describePizza, PIZZA_NAME, pizzaPrice } from "../pizza/helpers";
import { ICheckoutBody } from "../validators/checkout";

/**
 * Prices never come from the browser. Products use their price in Stripe,
 * and the price of a custom pizza is calculated here from its ingredients.
 */
export const toLineItems = (
  items: ICheckoutBody["items"]
): Stripe.Checkout.SessionCreateParams.LineItem[] =>
  items.map((item) =>
    "pizza" in item
      ? {
          quantity: item.quantity,
          price_data: {
            currency: PIZZA_CURRENCY,
            unit_amount: pizzaPrice(item.pizza),
            product_data: {
              name: PIZZA_NAME,
              description: describePizza(item.pizza),
            },
          },
        }
      : { quantity: item.quantity, price: item.priceId }
  );
