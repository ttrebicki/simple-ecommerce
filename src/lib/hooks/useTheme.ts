"use client";

import { useSyncExternalStore } from "react";
import { Theme, THEME_STORAGE_KEY } from "../constants/theme";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return () => observer.disconnect();
};

const getTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export const useTheme = () => {
  const theme = useSyncExternalStore<Theme>(subscribe, getTheme, () => "light");

  const toggleTheme = () => {
    const next: Theme = getTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked. The theme then lasts until the next page load.
    }
  };

  return { theme, toggleTheme };
};
