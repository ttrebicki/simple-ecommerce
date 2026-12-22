"use client";

import { useCartStore } from "@/lib/hooks/useCartStore";
import { Button } from "../Button";
import { IAddToCartButton } from "./types";
import toast from "react-hot-toast";
import { toastError } from "@/lib/helpers/toastError";
import Link from "next/link";
import { LuCheck } from "react-icons/lu";

export const AddToCartButton = ({ product, ...props }: IAddToCartButton) => {
  const { add, items } = useCartStore();
  const isInCart = items.some((i) => product.id === i.id);

  const handleAddToCart = () => {
    try {
      add(product);
      toast.success((t) => (
        <span className="flex items-center gap-1">
          {`${product.name} added to cart`}
          <Link
            href="/cart"
            onClick={() => toast.dismiss(t.id)}
            className="flex min-h-11 shrink-0 items-center px-3 font-medium text-accent dark:text-accent-soft"
          >
            {"View cart"}
          </Link>
        </span>
      ));
    } catch (error) {
      toastError(error);
    }
  };

  return (
    <Button
      {...props}
      disabled={isInCart}
      variant={isInCart ? "confirmed" : "outlined"}
      onClick={handleAddToCart}
    >
      {isInCart && <LuCheck aria-hidden size={20} strokeWidth={1.75} />}
      {isInCart ? "In cart" : "Add to cart"}
    </Button>
  );
};
