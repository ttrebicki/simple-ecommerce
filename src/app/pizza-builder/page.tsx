import { Metadata } from "next";
import { preload } from "react-dom";
import { pizzaFromQuery } from "@/lib/pizza/helpers";
import { Main } from "@/ui/layout/Main";
import { PizzaBuilder } from "@/ui/templates/PizzaBuilder";
import { MODEL_URL } from "@/ui/templates/PizzaBuilder/scene/constants";

export const metadata: Metadata = {
  title: "Build your pizza | Simple Ecommerce",
  description:
    "Choose the size, crust, sauce and toppings, and see your pizza in 3D.",
};

interface IPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Page({ searchParams }: IPageProps) {
  const { edit, ...query } = await searchParams;

  // Starts the download right away instead of after three.js has loaded.
  preload(MODEL_URL, { as: "fetch", crossOrigin: "anonymous" });

  return (
    <Main className="gap-5 pb-10 md:gap-8 md:pb-24">
      <h1>{"Build your pizza"}</h1>
      <PizzaBuilder
        initialPizza={pizzaFromQuery(query)}
        editedId={typeof edit === "string" ? edit : undefined}
      />
    </Main>
  );
}
