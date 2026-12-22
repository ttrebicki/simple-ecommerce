"use client";

import { ICartItemProps } from "./types";
import Image from "next/image";
import { Button, ButtonLink } from "@/ui/reusable/Button";
import { useCartStore } from "@/lib/hooks/useCartStore";
import { useHydrated } from "@/lib/hooks/useHydrated";
import Link from "next/link";
import { Box } from "@/ui/reusable/Box";
import { Quantity } from "@/ui/reusable/Quantity";
import { cartItemHref, describePizza } from "@/lib/pizza/helpers";
import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import { cartTotal, lineTotal } from "@/lib/helpers/cartTotals";
import toast from "react-hot-toast";
import { LuX } from "react-icons/lu";
import { EmptyCart } from "../EmptyCart";
import Loader from "@/ui/reusable/Loader";

const Item = ({ item, add, decrement, remove }: ICartItemProps) => {
  const { images, name, quantity, prices, id } = item;
  const removedMsg = `${name} removed from cart`;

  const handleAdd = () => {
    add({ ...item, quantity: 1 });
  };
  const handleDecrement = () => {
    decrement(id);
    if (quantity === 1) toast.success(removedMsg);
  };
  const handleRemove = () => {
    remove(id);
    toast.success(removedMsg);
  };

  return (
    <li className="grid grid-cols-[80px_1fr_auto] items-start gap-x-4 gap-y-2 border-line py-5 not-first:border-t md:grid-cols-[96px_1fr_auto_minmax(112px,auto)_44px] md:items-center md:gap-x-5">
      <div className="relative row-span-2 aspect-square overflow-hidden rounded-control bg-subtle md:row-span-1">
        {!!images?.[0] && (
          <Image
            fill
            src={images[0]}
            alt=""
            sizes="96px"
            className="object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <Link
          href={cartItemHref(item)}
          className="font-medium underline-offset-4 hover:underline"
        >
          {name}
        </Link>
        {item.pizza && (
          <span className="text-sm tracking-normal text-muted">
            {describePizza(item.pizza)}
          </span>
        )}
        {prices[0] && (
          <span className="text-sm tracking-normal text-muted">
            {`${friendlyPrice(prices[0])} each`}
          </span>
        )}
      </div>
      <button
        type="button"
        aria-label={`Remove ${name} from cart`}
        onClick={handleRemove}
        className="-mr-3 flex size-11 items-center justify-center justify-self-end rounded-control text-muted transition-colors hover:bg-subtle md:order-last"
      >
        <LuX aria-hidden size={20} strokeWidth={1.75} />
      </button>
      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 md:contents">
        <Quantity
          name={name}
          quantity={quantity}
          onDecrease={handleDecrement}
          onIncrease={handleAdd}
        />
        {prices[0] && (
          <span className="text-right font-medium">
            {friendlyPrice(lineTotal(item))}
          </span>
        )}
      </div>
    </li>
  );
};

export const CartItems = () => {
  const isHydrated = useHydrated();
  const { items, add, decrement, remove, clear } = useCartStore();

  if (!isHydrated) return <Loader />;
  if (!items.length) return <EmptyCart />;

  return (
    <>
      <h1>{"Your cart"}</h1>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
        <Box className="flex-1 md:py-2">
          <ul>
            {items.map((item) => (
              <Item
                key={item.id}
                item={item}
                add={add}
                decrement={decrement}
                remove={remove}
              />
            ))}
          </ul>
        </Box>
        <Box className="gap-5 py-5 md:py-7 lg:w-100">
          <div className="flex items-center justify-between gap-4">
            <span className="text-lg">{"Total"}</span>
            <span className="text-[1.375rem] leading-[1.2] font-medium tracking-[-0.025em] md:text-[1.75rem] lg:text-[2rem]">
              {friendlyPrice(cartTotal(items))}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <ButtonLink href="/cart/buy">{"Checkout"}</ButtonLink>
            <ButtonLink href="/" variant="outlined">
              {"Continue shopping"}
            </ButtonLink>
            <Button variant="text" onClick={clear}>
              {"Clear cart"}
            </Button>
          </div>
        </Box>
      </div>
    </>
  );
};
