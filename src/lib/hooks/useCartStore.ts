"use client";

import { create } from "zustand";
import { IPersistedCartState } from "../types/cart";
import { persist } from "zustand/middleware";

export const useCartStore = create<IPersistedCartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((state) => {
          const exists = state.items.find((i) => i.id === item.id);

          if (exists)
            return {
              items: state.items.map((i) =>
                i.id === item.id
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };

          return { items: [...state.items, item] };
        }),
      decrement: (id) =>
        set((state) => {
          const exists = state.items.find((i) => i.id === id);

          if (exists) {
            return {
              items: state.items
                .map((i) =>
                  i.id === id ? { ...i, quantity: i.quantity - 1 } : i
                )
                .filter((i) => i.quantity > 0),
            };
          }

          return state;
        }),
      remove: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      replace: (id, item) =>
        set((state) => {
          const old = state.items.find((i) => i.id === id);
          const same = state.items.find((i) => i.id === item.id && i !== old);
          const next = {
            ...item,
            quantity: (old?.quantity ?? 1) + (same?.quantity ?? 0),
          };

          return {
            items: old
              ? state.items
                  .filter((i) => i !== same)
                  .map((i) => (i === old ? next : i))
              : [...state.items.filter((i) => i !== same), next],
          };
        }),
      clear: () => set({ items: [] }),
    }),
    {
      name: "cart",
    }
  )
);
