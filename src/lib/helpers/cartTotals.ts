import { ICartProduct } from "../types/cart";

export const cartCount = (items: ICartProduct[]) =>
  items.reduce((sum, { quantity }) => sum + quantity, 0);

export const lineTotal = ({ prices, quantity }: ICartProduct) => ({
  currency: prices[0]?.currency ?? "",
  unit_amount: (prices[0]?.unit_amount || 0) * quantity,
});

export const cartTotal = (items: ICartProduct[]) => ({
  currency: items[0]?.prices[0]?.currency ?? "",
  unit_amount: items.reduce(
    (sum, item) => sum + lineTotal(item).unit_amount,
    0
  ),
});
