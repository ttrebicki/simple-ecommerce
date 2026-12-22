"use client";

import { useCartStore } from "@/lib/hooks/useCartStore";
import { useEffect } from "react";

const STORAGE_KEY = "last-paid-session";

/**
 * Empties the cart once per paid order, so opening the same thank-you page
 * again later doesn't remove products added in the meantime.
 */
export const ResetCart = ({ sessionId }: { sessionId: string }) => {
  const clear = useCartStore((state) => state.clear);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === sessionId) return;
      localStorage.setItem(STORAGE_KEY, sessionId);
    } catch {
      // Without storage the cart isn't kept between visits either.
    }
    clear();
  }, [clear, sessionId]);

  return null;
};
