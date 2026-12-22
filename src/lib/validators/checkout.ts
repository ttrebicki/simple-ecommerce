import { z } from "zod";

export const checkoutSchema = z.object({
  /** Tells the thank-you page whether the cart has been paid for. */
  source: z.enum(["cart", "product"]),
  items: z
    .array(
      z.object({
        priceId: z.string().startsWith("price_"),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1)
    .max(50),
});

export type ICheckoutBody = z.infer<typeof checkoutSchema>;
export type CheckoutSource = ICheckoutBody["source"];
