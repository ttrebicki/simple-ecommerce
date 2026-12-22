import { ICartProduct, ICartState } from "@/lib/types/cart";

export interface ICartItemProps
  extends Pick<ICartState, "add" | "decrement" | "remove"> {
  item: ICartProduct;
}
