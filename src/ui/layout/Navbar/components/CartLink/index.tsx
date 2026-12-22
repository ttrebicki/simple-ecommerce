"use client";

import { cartCount } from "@/lib/helpers/cartTotals";
import { useCartStore } from "@/lib/hooks/useCartStore";
import Link from "next/link";
import { LuShoppingCart } from "react-icons/lu";
import { navItemCn } from "../../constants";

export const CartLink = () => {
  const count = cartCount(useCartStore((state) => state.items));

  return (
    <Link
      href="/cart"
      aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className={navItemCn}
    >
      <LuShoppingCart aria-hidden size={20} strokeWidth={1.75} />
      <span className="hidden md:inline">{"Cart"}</span>
      {!!count && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-sm tracking-normal text-on-accent">
          {count}
        </span>
      )}
    </Link>
  );
};
