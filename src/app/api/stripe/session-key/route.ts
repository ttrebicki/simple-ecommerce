import { toLineItems } from "@/lib/api/checkout";
import { ISessionKeyResponse } from "@/lib/types/stripe";
import { checkoutSchema } from "@/lib/validators/checkout";
import { NextResponse } from "next/server";
import Stripe from "stripe";

export const runtime = "nodejs"; // force runtime for App Router

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = checkoutSchema.safeParse(await req.json().catch(() => null));

  if (!body.success)
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });

  const { items, source } = body.data;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: toLineItems(items),
      mode: "payment",
      ui_mode: "custom",
      metadata: { source },
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/return?session_id={CHECKOUT_SESSION_ID}`,
    });

    return NextResponse.json<ISessionKeyResponse>({
      sessionKey: session.client_secret,
    });
  } catch (error: unknown) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
