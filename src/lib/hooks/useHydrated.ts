import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False on the server and during hydration, before the stored cart is known. */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
