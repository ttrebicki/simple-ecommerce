import { IFormattedStripeProduct } from "@/lib/types/stripe";
import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id)
    return NextResponse.json(
      { message: "Product 'id' missing." },
      { status: 400 }
    );

  const stripeServer = new Stripe(process.env.STRIPE_SECRET_KEY!);

  try {
    const product = await stripeServer.products.retrieve(id);
    const prices = await stripeServer.prices.list({
      active: true,
      product: product.id,
    });

    return NextResponse.json<IFormattedStripeProduct>({
      ...product,
      prices: prices.data.map(({ currency, unit_amount, id }) => ({
        currency,
        unit_amount,
        id,
      })),
    });
  } catch (error) {
    const isMissing =
      error instanceof Stripe.errors.StripeError &&
      error.code === "resource_missing";

    return NextResponse.json({ error }, { status: isMissing ? 404 : 500 });
  }
}
