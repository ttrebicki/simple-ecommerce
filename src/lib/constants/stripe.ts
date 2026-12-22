import { Appearance } from "@stripe/stripe-js";
import { Theme } from "./theme";

// Stripe renders in an iframe and can't read our CSS variables,
// so these values repeat the tokens from globals.css.
const colors = {
  light: {
    surface: "#ffffff",
    text: "#171717",
    muted: "#5c5c5a",
    control: "#868684",
    accentStrong: "#22613f",
    danger: "#b3321f",
  },
  dark: {
    surface: "#1b1d1c",
    text: "#f2f3f2",
    muted: "#a5aaa7",
    control: "#7b827e",
    accentStrong: "#8fd1ae",
    danger: "#f28b78",
  },
};

export const getAppearance = (theme: Theme): Appearance => {
  const c = colors[theme];

  return {
    theme: theme === "dark" ? "night" : "stripe",
    variables: {
      colorPrimary: c.accentStrong,
      colorBackground: c.surface,
      colorText: c.text,
      colorTextSecondary: c.muted,
      colorTextPlaceholder: c.muted,
      colorDanger: c.danger,
      fontFamily: "Inter, Helvetica Neue, sans-serif",
      spacingUnit: "4px",
      borderRadius: "12px",
    },
    rules: {
      ".Input": {
        border: `1px solid ${c.control}`,
        boxShadow: "none",
        padding: "14px 16px",
      },
      ".Input:focus": {
        border: `1px solid ${c.accentStrong}`,
        boxShadow: `0 0 0 1px ${c.accentStrong}`,
      },
      ".Label": { fontSize: "14px", fontWeight: "500", marginBottom: "8px" },
    },
  };
};
