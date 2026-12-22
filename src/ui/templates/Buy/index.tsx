"use client";

import { stripeClient } from "@/lib/api/stripe";
import { interUrl } from "@/lib/constants/fonts";
import { getAppearance } from "@/lib/constants/stripe";
import { Box } from "@/ui/reusable/Box";
import Loader from "@/ui/reusable/Loader";
import { TextField } from "@/ui/reusable/TextField";
import { CheckoutProvider } from "@stripe/react-stripe-js";
import { useForm } from "react-hook-form";
import { Payment } from "./components/Payment";
import { useSessionKey } from "@/lib/hooks/useSessionKey";
import { zodResolver } from "@hookform/resolvers/zod";
import { buyValidator } from "@/lib/validators/buy";
import { getAuth } from "firebase/auth";
import { app } from "@/lib/api/firebase_client";
import { ReactNode, useEffect, useState } from "react";
import { useTheme } from "@/lib/hooks/useTheme";
import { CheckoutSource } from "@/lib/validators/checkout";
import { Button } from "@/ui/reusable/Button";
import { IOrderSummaryProps, OrderSummary } from "./components/OrderSummary";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-4">
    <h3>{title}</h3>
    {children}
  </section>
);

interface IBuyProps extends IOrderSummaryProps {
  source: CheckoutSource;
}

export default function Buy({ products, editable, source }: IBuyProps) {
  const { theme } = useTheme();
  const { currentUser } = getAuth(app);

  const {
    watch,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    resolver: zodResolver(buyValidator),
    defaultValues: {
      name: currentUser?.displayName || "",
      email: currentUser?.email || "",
      billingAddress: {
        address: { country: "DK", city: "", postal_code: "", line1: "" },
      },
    },
  });
  const { sessionKey, isKeyLoading, retry } = useSessionKey(products, source);
  const [isStripeBlocked, setStripeBlocked] = useState(false);

  useEffect(() => {
    // Rejects when the browser can't load Stripe.js, e.g. because of an ad blocker.
    stripeClient.catch(() => setStripeBlocked(true));
  }, []);

  const name = watch("name");
  const email = watch("email");
  const billingAddress = watch("billingAddress");

  useEffect(() => {
    if (currentUser?.email) {
      setValue("email", currentUser.email);
    }

    if (currentUser?.displayName) {
      setValue("name", currentUser.displayName);
    }
  }, [currentUser]);

  return (
    <div className="flex flex-col gap-4 lg:flex-row-reverse lg:items-start lg:gap-6">
      <OrderSummary products={products} editable={editable} />
      <Box className="flex-1 py-5 md:py-7">
        <form className="flex flex-col gap-8">
          <Section title="Contact">
            <div className="flex flex-col gap-4 md:flex-row">
              <TextField
                label={"Email"}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                required
                {...register("email")}
              />
              <TextField
                label={"Full name"}
                autoComplete="name"
                error={errors.name?.message}
                required
                {...register("name")}
              />
            </div>
          </Section>
          <Section title="Delivery">
            <TextField
              label={"Address"}
              autoComplete="street-address"
              error={errors.billingAddress?.address?.line1?.message}
              required
              {...register("billingAddress.address.line1")}
            />
            <div className="flex gap-3 md:gap-4">
              <TextField
                label={"Postal code"}
                autoComplete="postal-code"
                error={errors.billingAddress?.address?.postal_code?.message}
                required
                {...register("billingAddress.address.postal_code")}
              />
              <TextField
                label={"City"}
                autoComplete="address-level2"
                error={errors.billingAddress?.address?.city?.message}
                required
                {...register("billingAddress.address.city")}
              />
            </div>
            {/* The country is fixed. The form itself holds the code "DK". */}
            <TextField label={"Country"} value="Denmark" disabled readOnly />
          </Section>
          <Section title="Payment">
            {isKeyLoading && <Loader />}
            {!isKeyLoading && (!sessionKey || isStripeBlocked) && (
              <div className="flex flex-col items-start gap-4">
                <p role="alert" className="text-danger">
                  {isStripeBlocked
                    ? "The payment form is blocked. Turn off your ad blocker for this page and refresh it."
                    : "The payment form couldn't load."}
                </p>
                {!isStripeBlocked && (
                  <Button variant="outlined" onClick={retry}>
                    {"Try again"}
                  </Button>
                )}
              </div>
            )}
            {sessionKey && !isKeyLoading && !isStripeBlocked && (
              <CheckoutProvider
                key={sessionKey}
                stripe={stripeClient}
                options={{
                  elementsOptions: {
                    appearance: getAppearance(theme),
                    fonts: [{ cssSrc: interUrl }],
                  },
                  fetchClientSecret: async () => sessionKey,
                }}
              >
                <Payment
                  email={email}
                  name={name}
                  billingAddress={billingAddress}
                  handleSubmit={handleSubmit}
                />
              </CheckoutProvider>
            )}
          </Section>
        </form>
      </Box>
    </div>
  );
}
