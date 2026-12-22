import { PropsWithChildren } from "react";
import clsx from "clsx";

export const Main = ({
  children,
  className = "gap-7 pb-16 md:gap-10 md:pb-24 lg:gap-12 lg:pb-30",
}: PropsWithChildren<{ className?: string }>) => {
  return (
    <div className={clsx("flex flex-1 flex-col", className)}>{children}</div>
  );
};
