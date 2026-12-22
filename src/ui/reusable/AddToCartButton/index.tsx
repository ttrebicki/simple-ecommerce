"use client";

import { useCartStore } from "@/lib/hooks/useCartStore";
import { Button } from "../Button";
import { IAddToCartButton } from "./types";
import { toastError } from "@/lib/helpers/toastError";
import { toastAddedToCart } from "@/lib/helpers/toastAddedToCart";
import { LuCheck } from "react-icons/lu";

export const AddToCartButton = ({ product, ...props }: IAddToCartButton) => {
  const { add, items } = useCartStore();
  const isInCart = items.some((i) => product.id === i.id);

  const handleAddToCart = () => {
    try {
      add(product);
      toastAddedToCart(product.name);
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
