import clsx from "clsx";
import { IBoxProps } from "./types";

export const Box = ({ className, ...props }: IBoxProps) => (
  <div
    {...props}
    className={clsx(
      "flex min-w-0 flex-col rounded-panel bg-surface px-5 md:px-7",
      className
    )}
  />
);
