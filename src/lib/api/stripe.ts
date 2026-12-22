import { loadStripe } from "@stripe/stripe-js";
import { uri } from "../constants/uri";
import { ISessionKeyResponse } from "../types/stripe";
import { ICartProduct } from "../types/cart";
import { CheckoutSource, ICheckoutBody } from "../validators/checkout";

export const stripeClient = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

const ATTEMPTS = 2;

export const fetchSessionKey = async (
  items: ICartProduct[],
  source: CheckoutSource
) => {
  const body: ICheckoutBody = {
    source,
    items: items.map(({ pizza, prices, quantity }) =>
      pizza ? { pizza, quantity } : { priceId: prices[0].id, quantity }
    ),
  };

  // A cold server can fail once, so a single error isn't shown to the customer.
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(uri.getSessionKey, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("The payment couldn't be started.");

      const { sessionKey }: ISessionKeyResponse = await res.json();
      return sessionKey;
    } catch (error) {
      if (attempt >= ATTEMPTS) throw error;
    }
  }
};
