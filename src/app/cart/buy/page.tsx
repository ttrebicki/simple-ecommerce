"use client";
import { useCartStore } from "@/lib/hooks/useCartStore";
import { useHydrated } from "@/lib/hooks/useHydrated";

import { Main } from "@/ui/layout/Main";
import Loader from "@/ui/reusable/Loader";
import Buy from "@/ui/templates/Buy";
import { EmptyCart } from "@/ui/templates/Cart/components/EmptyCart";

export default function CartBuy() {
  const isHydrated = useHydrated();
  const items = useCartStore((state) => state.items);

  return (
    <Main>
      {!isHydrated ? (
        <Loader />
      ) : items.length ? (
        <>
          <h1>{"Checkout"}</h1>
          <Buy products={items} source="cart" />
        </>
      ) : (
        <EmptyCart />
      )}
    </Main>
  );
}
