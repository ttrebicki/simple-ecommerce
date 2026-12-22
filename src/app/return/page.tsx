import { Main } from "@/ui/layout/Main";
import { PageProps } from "../../../.next/types/app/return/page";
import { Box } from "@/ui/reusable/Box";
import { notFound } from "next/navigation";
import Stripe from "stripe";
import { Message } from "@/ui/reusable/Message";
import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import { ResetCart } from "@/ui/templates/Cart/components/ResetCart";
import { ButtonLink } from "@/ui/reusable/Button";

export default async function Return({ searchParams }: PageProps) {
  const stripeServer = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const { session_id } = await searchParams;

  if (typeof session_id !== "string") notFound();

  const session = await stripeServer.checkout.sessions
    .retrieve(session_id, { expand: ["line_items", "payment_intent"] })
    .catch(() => null);

  if (!session) notFound();

  const { line_items, metadata, payment_intent, status } = session;

  if (status !== "complete")
    return (
      <Main>
        <h1>{"Payment not completed"}</h1>
        <Message
          text={"You haven't been charged. Your cart is still there."}
          href={"/cart"}
          action={"Back to cart"}
        />
      </Main>
    );

  return (
    <Main>
      <h1>{"Thank you for your order"}</h1>
      <div className="flex w-full max-w-160 flex-col gap-5">
        <Box className="py-5 md:py-7">
          <ul className="flex flex-col gap-3 pb-5">
            {line_items?.data.map((i) => (
              <li key={i.id} className="flex justify-between gap-4">
                <span className="font-medium">{i.description}</span>
                {i.price && (
                  <span className="text-right text-muted">
                    {i.quantity} x{" "}
                    {friendlyPrice({
                      unit_amount: i.price.unit_amount,
                      currency: i.currency,
                    })}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {!!payment_intent && typeof payment_intent !== "string" && (
            <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
              <span className="text-lg">{"Total"}</span>
              <span className="text-[1.375rem] leading-[1.2] font-medium tracking-[-0.025em] md:text-[1.75rem] lg:text-[2rem]">
                {friendlyPrice({
                  unit_amount: payment_intent.amount,
                  currency: payment_intent.currency,
                })}
              </span>
            </div>
          )}
        </Box>
        <ButtonLink href={"/"} className="w-full md:w-auto md:self-start">
          {"Back to shop"}
        </ButtonLink>
      </div>
      {metadata?.source === "cart" && <ResetCart sessionId={session_id} />}
    </Main>
  );
}
