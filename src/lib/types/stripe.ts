import { StripeCheckoutContact } from "@stripe/stripe-js";
import Stripe from "stripe";

export interface ISessionKeyResponse {
  sessionKey: string | null;
}

export interface IStripeForm {
  email: string;
  name: string;
  billingAddress: StripeCheckoutContact;
}

export interface IPrice {
  currency: string;
  unit_amount: number | null;
  id: string;
}

export interface IFormattedStripeProduct extends Stripe.Product {
  prices: IPrice[];
}
