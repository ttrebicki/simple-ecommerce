import Image from "next/image";
import Link from "next/link";
import { Box } from "@/ui/reusable/Box";
import { Quantity } from "@/ui/reusable/Quantity";
import { ICartProduct, ICartState } from "@/lib/types/cart";
import { describePizza } from "@/lib/pizza/helpers";
import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import { cartTotal, lineTotal } from "@/lib/helpers/cartTotals";

export interface IOrderSummaryProps {
  products: ICartProduct[];
  /** When passed, quantities can be changed here. Otherwise it links to the cart. */
  editable?: Pick<ICartState, "add" | "decrement">;
}

export const OrderSummary = ({ products, editable }: IOrderSummaryProps) => (
  <Box className="gap-5 py-5 md:py-7 lg:w-100">
    <div className="flex min-h-11 items-center justify-between gap-4">
      <h3>{"Your items"}</h3>
      {!editable && (
        <Link
          href="/cart"
          className="flex min-h-11 items-center font-medium underline underline-offset-4"
        >
          {"Edit cart"}
        </Link>
      )}
    </div>
    <ul className="flex flex-col gap-5">
      {products.map((product) => (
        <li key={product.id} className="flex items-center gap-3.5">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-control bg-subtle">
            {!!product.images?.[0] && (
              <Image
                fill
                src={product.images[0]}
                alt=""
                sizes="56px"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-medium">{product.name}</span>
            {product.pizza && (
              <span className="text-sm tracking-normal text-muted">
                {describePizza(product.pizza)}
              </span>
            )}
            {!editable && (
              <span className="text-sm tracking-normal text-muted">
                {`Qty ${product.quantity}`}
              </span>
            )}
          </div>
          {editable ? (
            <Quantity
              name={product.name}
              quantity={product.quantity}
              isDecreaseDisabled={product.quantity === 1}
              onDecrease={() => editable.decrement(product.id)}
              onIncrease={() => editable.add({ ...product, quantity: 1 })}
            />
          ) : (
            <span className="font-medium whitespace-nowrap">
              {friendlyPrice(lineTotal(product))}
            </span>
          )}
        </li>
      ))}
    </ul>
    <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
      <span className="text-lg">{"Total"}</span>
      <span className="text-[1.375rem] leading-[1.2] font-medium tracking-[-0.025em] md:text-[1.75rem] lg:text-[2rem]">
        {friendlyPrice(cartTotal(products))}
      </span>
    </div>
  </Box>
);
