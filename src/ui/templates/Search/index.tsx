import { List } from "@/ui/reusable/List";
import { SearchForm } from "./components/SearchForm";
import { productApi } from "@/lib/api/product";
import { Main } from "@/ui/layout/Main";
import { Message } from "@/ui/reusable/Message";
import { PageProps } from "../../../../.next/types/app/page";

export default async function Search({ searchParams }: PageProps) {
  const { search } = await searchParams;
  const phrase = typeof search === "string" ? search.trim() : "";
  const isPhrase = !!phrase.length;
  const res = isPhrase
    ? await productApi.searchProducts(phrase, 12)
    : await productApi.getProductList();
  const isEmpty = isPhrase && res?.data?.length === 0;

  return (
    <Main>
      <div className="@container flex flex-col gap-5 md:gap-9">
        {isPhrase ? (
          <h1>{`${isEmpty ? "No results" : "Results"} for “${phrase}”`}</h1>
        ) : (
          <h1 className="wordmark">{"simple-ecommerce"}</h1>
        )}
        <SearchForm phrase={phrase} />
      </div>
      {isEmpty && (
        <Message
          text={"Check the spelling or browse everything we have."}
          href={"/"}
          action={"Show all products"}
        />
      )}
      {!!res?.data?.length && (
        <List
          key={phrase}
          initialData={res.data}
          phrase={phrase}
          hasMore={res.has_more}
          nextPage={isPhrase && "next_page" in res ? res.next_page : undefined}
          isCountShown
        />
      )}
    </Main>
  );
}
