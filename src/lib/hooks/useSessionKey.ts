import { useCallback, useEffect, useState } from "react";
import { fetchSessionKey } from "../api/stripe";
import { ICartProduct } from "../types/cart";
import { CheckoutSource } from "../validators/checkout";

export const useSessionKey = (
  items: ICartProduct[],
  source: CheckoutSource
) => {
  const [sessionKey, setSessionKey] = useState<string | null>(null);
  const [isKeyLoading, setKeyLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let canceled = false;

    (async () => {
      setSessionKey(null);
      setKeyLoading(true);
      try {
        const res = await fetchSessionKey(items, source);

        if (!canceled) setSessionKey(res);
      } catch (error) {
        console.error(error);
      } finally {
        if (!canceled) setKeyLoading(false);
      }
    })();

    return () => {
      canceled = true;
    };
  }, [items, source, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { sessionKey, isKeyLoading, retry };
};
