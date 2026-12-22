import { layoutConstraintsCn } from "@/lib/constants/ui";
import Link from "next/link";
import { PIZZA_PATH } from "@/lib/pizza/helpers";
import { navItemCn } from "./constants";
import { AccountLink } from "./components/AccountLink";
import { CartLink } from "./components/CartLink";
import { ThemeToggle } from "./components/ThemeToggle";

export const Navbar = () => {
  return (
    <header className="sticky top-0 z-10 bg-page/88 backdrop-blur-xl">
      <nav
        aria-label="Main"
        className={`${layoutConstraintsCn} flex h-16 items-center justify-between md:h-18`}
      >
        <Link href="/" className="py-2.5 font-medium">
          {"simple-ecommerce"}
        </Link>
        <div className="-mr-3 flex items-center md:gap-2">
          <Link href={PIZZA_PATH} className={`${navItemCn} max-md:hidden`}>
            {"Build a pizza"}
          </Link>
          <ThemeToggle />
          <AccountLink />
          <CartLink />
        </div>
      </nav>
    </header>
  );
};
