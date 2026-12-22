import Link from "next/link";
import { IListElementProps } from "./types";
import Image from "next/image";
import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import { LuArrowRight } from "react-icons/lu";

export const ListElement = ({ item }: IListElementProps) => {
  const { id, images, name, prices } = item;

  return (
    <li className="min-w-0">
      <Link href={`/product/${id}`} className="group flex flex-col gap-3.5">
        <div className="relative aspect-square overflow-hidden rounded-card bg-subtle">
          {!!images[0] && (
            <Image
              src={images[0]}
              alt=""
              fill
              sizes="(min-width: 1024px) 302px, (min-width: 768px) 33vw, 50vw"
              className="object-cover"
            />
          )}
          <span className="absolute right-3 bottom-3 hidden size-11 items-center justify-center rounded-full bg-surface opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:flex">
            <LuArrowRight aria-hidden size={20} strokeWidth={1.75} />
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-medium underline-offset-4 group-hover:underline">
            {name}
          </span>
          {prices[0] && (
            <span className="text-muted">{friendlyPrice(prices[0])}</span>
          )}
        </div>
      </Link>
    </li>
  );
};
