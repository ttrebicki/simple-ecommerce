import { ComponentProps } from "react";
import Link from "next/link";

export type ButtonVariant = "contained" | "outlined" | "text" | "confirmed";

export interface IButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
}

export interface IButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
}
