import { toastError } from "@/lib/helpers/toastError";
import { IStripeForm } from "@/lib/types/stripe";
import { Button } from "@/ui/reusable/Button";
import { PaymentElement, useCheckout } from "@stripe/react-stripe-js";
import { FormEvent, useEffect } from "react";
import { UseFormHandleSubmit } from "react-hook-form";

export const Payment = ({
  email,
  billingAddress,
  handleSubmit,
}: IStripeForm & { handleSubmit: UseFormHandleSubmit<IStripeForm> }) => {
  const {
    confirm,
    canConfirm,
    updateEmail,
    updateBillingAddress,
    updateShippingAddress,
  } = useCheckout();

  useEffect(() => {
    if (email) updateEmail(email);
  }, [email, updateEmail]);

  useEffect(() => {
    if (billingAddress) updateBillingAddress(billingAddress);
  }, [billingAddress, updateBillingAddress, updateShippingAddress]);

  const onSubmit = async (event: FormEvent<HTMLButtonElement>) => {
    event.preventDefault();

    try {
      if (!canConfirm) {
        console.error("Validation error");
        toastError("Validation error");
      }

      const res = await confirm();

      if (res.type === "error") {
        console.error(res.error);
        toastError(res.error);
      }
    } catch (error) {
      console.error(error);
      toastError(error);
    }
  };

  return (
    <>
      <PaymentElement
        options={{
          fields: {
            billingDetails: {
              address: {
                line1: "never",
                city: "never",
                postalCode: "never",
                country: "never",
              },
              email: "never",
              name: "never",
            },
          },
        }}
      />
      <p className="-mb-2 pt-3 text-sm tracking-normal text-muted">
        {"All fields are required."}
      </p>
      <Button
        onClick={(e) => {
          e.preventDefault();
          handleSubmit(async () => {
            await onSubmit(e);
          })();
        }}
        disabled={!canConfirm}
        type="submit"
      >
        {"Place order"}
      </Button>
    </>
  );
};
