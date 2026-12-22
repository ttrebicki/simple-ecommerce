"use client";
import { useBuyStore } from "@/lib/hooks/useBuyStore";
import Buy from "@/ui/templates/Buy";
import useSWR from "swr";
import { productApi } from "@/lib/api/product";
import Loader from "@/ui/reusable/Loader";
import { Main } from "@/ui/layout/Main";
import { PageProps } from "../../../../../.next/types/app/product/[id]/buy/page";
import { useEffect, useMemo, useState } from "react";
import { toastError } from "@/lib/helpers/toastError";

export default function Page({ params }: PageProps) {
  const [productId, setId] = useState<string>();
  const buyStore = useBuyStore();
  const productFromStore = buyStore.items.find((i) => i.id === productId);
  // Keeps the same array between renders, so Buy doesn't open a new session.
  const products = useMemo(
    () => (productFromStore ? [productFromStore] : []),
    [productFromStore]
  );
  const { data: product, isLoading } = useSWR(
    productId || null,
    productApi.getProduct
  );

  useEffect(() => {
    (async () => {
      try {
        const { id } = await params;
        setId(id);
      } catch (error) {
        console.error(error);
        toastError(error);
      }
    })();
  }, [params]);

  useEffect(() => {
    if (!productFromStore && product) buyStore.add({ ...product, quantity: 1 });
  }, [product]);

  return (
    <Main>
      <h1>{"Checkout"}</h1>
      {isLoading || !productId ? (
        <Loader />
      ) : (
        !!products.length && <Buy products={products} source="product" editable={buyStore} />
      )}
    </Main>
  );
}
