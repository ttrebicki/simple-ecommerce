import { Main } from "@/ui/layout/Main";
import { productApi } from "@/lib/api/product";
import Image from "next/image";
import { List } from "@/ui/reusable/List";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Message } from "@/ui/reusable/Message";
import { ButtonLink } from "@/ui/reusable/Button";
import { AddToCartButton } from "@/ui/reusable/AddToCartButton";
import { PageProps } from "../../../../.next/types/app/page";
import { IFormattedStripeProduct } from "@/lib/types/stripe";
import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import { LuArrowLeft } from "react-icons/lu";

export default async function Product({ params }: PageProps) {
  const { id } = await params;
  const product = await productApi.getProduct(id);

  if (product === null) notFound();
  if (!product)
    return (
      <Main>
        <h1>{"We couldn't load this product"}</h1>
        <Message
          text={"Please try again in a moment."}
          href={"/"}
          action={"Back to shop"}
        />
      </Main>
    );

  const { images, name, description, active, prices } = product;
  const splitName = name.split(" ");
  const relatedProducts = await productApi.searchProducts(splitName[0], 4);
  const filteredProducts = relatedProducts?.data?.filter((p) => p.id !== id);
  const isAvailable = active && !!prices[0];

  return (
    <Main className="gap-3 md:gap-5 md:pb-24 lg:pb-30">
      <Link
        href="/"
        className="flex min-h-11 items-center gap-2 self-start font-medium underline-offset-4 hover:underline"
      >
        <LuArrowLeft aria-hidden size={20} strokeWidth={1.75} />
        {"All products"}
      </Link>
      <div className="flex flex-col gap-6 md:flex-row md:gap-8 lg:gap-18">
        <div className="relative aspect-square overflow-hidden rounded-panel bg-subtle md:flex-1 md:self-start">
          {!!images[0] && (
            <Image
              src={images[0]}
              alt={name}
              fill
              priority
              sizes="(min-width: 1440px) 604px, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-5 md:flex-1 md:gap-7">
          <div className="flex flex-col gap-1.5 md:gap-3">
            <h1>{name}</h1>
            <p className="text-[1.375rem] leading-[1.2] font-medium tracking-[-0.025em] md:text-[1.75rem] lg:text-[2rem]">
              {isAvailable
                ? friendlyPrice(prices[0])
                : "Currently unavailable"}
            </p>
          </div>
          {description && (
            <p className="text-muted lg:text-lg lg:leading-[1.6]">
              {description}
            </p>
          )}
          {isAvailable && (
            <div className="hidden gap-3 md:flex">
              <BuyActions product={product} />
            </div>
          )}
        </div>
      </div>
      {!!filteredProducts?.length && (
        <section className="flex flex-col gap-5 pt-8 md:pt-15">
          <h2>{"Similar"}</h2>
          <List initialData={filteredProducts} limit={4} isFetchMoreDisabled />
        </section>
      )}
      <div className="flex-1 pb-8 md:hidden" />
      {isAvailable && (
        <div className="sticky bottom-0 z-10 -mx-5 flex gap-3 bg-surface px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(0_0_0/0.08)] md:hidden">
          <BuyActions product={product} />
        </div>
      )}
    </Main>
  );
}

/** Keeps only what the cart needs, because the cart is stored in the browser. */
const toCartProduct = ({ id, name, images, prices }: IFormattedStripeProduct) => ({
  id,
  name,
  images,
  prices,
  quantity: 1,
});

const BuyActions = ({
  product,
}: {
  product: IFormattedStripeProduct;
}) => (
  <>
    <ButtonLink
      href={`/product/${product.id}/buy`}
      className="flex-1 px-3 whitespace-nowrap"
    >
      {"Buy now"}
    </ButtonLink>
    <AddToCartButton
      product={toCartProduct(product)}
      className="flex-1 px-3 whitespace-nowrap"
    />
  </>
);
