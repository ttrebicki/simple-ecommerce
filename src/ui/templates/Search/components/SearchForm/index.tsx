import Link from "next/link";
import { LuSearch, LuX } from "react-icons/lu";

export const SearchForm = ({ phrase }: { phrase: string }) => {
  return (
    <form
      action="/"
      role="search"
      className="flex h-16 items-center gap-3 rounded-card border border-control bg-surface p-1.5 pl-5 focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-accent-strong"
    >
      <LuSearch
        aria-hidden
        size={20}
        strokeWidth={1.75}
        className="hidden shrink-0 text-muted md:block"
      />
      <input
        // Resets the uncontrolled input when the phrase in the URL changes.
        key={phrase}
        type="text"
        enterKeyHint="search"
        name="search"
        aria-label="Find a product"
        defaultValue={phrase}
        placeholder="Find a product..."
        className="h-full min-w-0 flex-1 placeholder:text-muted focus:outline-none"
      />
      {!!phrase && (
        <Link
          href="/"
          aria-label="Clear search"
          className="flex size-11 shrink-0 items-center justify-center rounded-control text-muted hover:bg-subtle"
        >
          <LuX aria-hidden size={20} strokeWidth={1.75} />
        </Link>
      )}
      <button
        type="submit"
        className="flex h-full min-w-13 shrink-0 items-center justify-center rounded-control bg-accent font-medium text-on-accent transition-colors hover:bg-accent-hover md:px-6"
      >
        <LuSearch
          aria-hidden
          size={20}
          strokeWidth={1.75}
          className="md:hidden"
        />
        <span className="sr-only md:not-sr-only">{"Search"}</span>
      </button>
    </form>
  );
};
