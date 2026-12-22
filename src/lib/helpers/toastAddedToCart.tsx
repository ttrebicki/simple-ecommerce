import Link from "next/link";
import toast from "react-hot-toast";

export const toastAddedToCart = (name: string) =>
  toast.success((t) => (
    <span className="flex items-center gap-1">
      {`${name} added to cart`}
      <Link
        href="/cart"
        onClick={() => toast.dismiss(t.id)}
        className="flex min-h-11 shrink-0 items-center px-3 font-medium text-accent dark:text-accent-soft"
      >
        {"View cart"}
      </Link>
    </span>
  ));
