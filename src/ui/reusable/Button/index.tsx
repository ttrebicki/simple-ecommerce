import clsx from "clsx";
import Link from "next/link";
import { ButtonVariant, IButtonLinkProps, IButtonProps } from "./types";

const baseCn =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-control px-6 py-3 text-center font-medium transition-colors";

const variantCn: Record<ButtonVariant, string> = {
  contained:
    "bg-accent text-on-accent enabled:hover:bg-accent-hover [a]:hover:bg-accent-hover disabled:bg-subtle disabled:text-muted",
  outlined:
    "border border-control enabled:hover:bg-subtle [a]:hover:bg-subtle disabled:border-line disabled:text-muted",
  text: "enabled:hover:bg-subtle [a]:hover:bg-subtle disabled:text-muted",
  confirmed: "bg-accent-soft text-accent-strong",
};

export const Button = ({
  variant = "contained",
  className,
  type = "button",
  ...props
}: IButtonProps) => (
  <button
    {...props}
    type={type}
    className={clsx(baseCn, variantCn[variant], className)}
  />
);

export const ButtonLink = ({
  variant = "contained",
  className,
  ...props
}: IButtonLinkProps) => (
  <Link {...props} className={clsx(baseCn, variantCn[variant], className)} />
);
