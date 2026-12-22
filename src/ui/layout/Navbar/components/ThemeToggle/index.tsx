"use client";

import { useTheme } from "@/lib/hooks/useTheme";
import { LuMoon, LuSun } from "react-icons/lu";
import { navItemCn } from "../../constants";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Dark mode"
      aria-pressed={theme === "dark"}
      className={navItemCn}
    >
      <LuMoon aria-hidden size={20} strokeWidth={1.75} className="dark:hidden" />
      <LuSun
        aria-hidden
        size={20}
        strokeWidth={1.75}
        className="hidden dark:block"
      />
    </button>
  );
};
