import { LuCheck, LuPlus } from "react-icons/lu";
import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import {
  COVERAGES,
  Coverage,
  IPizzaConfig,
  keysOf,
  PIZZA_CURRENCY,
  Topping,
  TOPPING_IDS,
  TOPPINGS,
} from "@/lib/pizza/config";
import { toppingPrice } from "@/lib/pizza/helpers";

interface IToppingPickerProps {
  value: IPizzaConfig["toppings"];
  onChange: (id: Topping, coverage?: Coverage) => void;
}

/** A small round pizza with the covered part filled in. */
const CoverageIcon = ({ coverage }: { coverage: Coverage }) => (
  <svg aria-hidden viewBox="0 0 20 20" className="size-5">
    <path
      d={
        {
          left: "M10 2a8 8 0 0 0 0 16z",
          whole: "M10 2a8 8 0 0 0 0 16a8 8 0 0 0 0-16z",
          right: "M10 2a8 8 0 0 1 0 16z",
        }[coverage]
      }
      fill="currentColor"
    />
    <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const ToppingPicker = ({ value, onChange }: IToppingPickerProps) => (
  <fieldset className="flex min-w-0 flex-col">
    <legend className="mb-1 font-medium">{"Toppings"}</legend>
    <ul>
      {TOPPING_IDS.map((id) => {
        const { label } = TOPPINGS[id];
        const coverage = value[id];

        return (
          <li
            key={id}
            className="flex min-h-14 items-center justify-between gap-3 border-line not-first:border-t"
          >
            <label className="flex min-h-14 flex-1 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={!!coverage}
                onChange={() => onChange(id, coverage ? undefined : "whole")}
                className="peer sr-only"
              />
              <span className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-control peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-strong">
                {coverage ? (
                  <LuCheck aria-hidden size={16} strokeWidth={2.5} />
                ) : (
                  <LuPlus aria-hidden size={16} strokeWidth={1.75} />
                )}
              </span>
              <span className="flex flex-col">
                {label}
                <span className="text-sm tracking-normal text-muted">
                  {`+${friendlyPrice({
                    unit_amount: toppingPrice(id, coverage),
                    currency: PIZZA_CURRENCY,
                  })}`}
                </span>
              </span>
            </label>
            {coverage && (
              <div
                role="group"
                aria-label={`Where to put: ${label}`}
                className="flex rounded-control bg-page p-0.5"
              >
                {keysOf(COVERAGES).map((side) => (
                  <button
                    key={side}
                    type="button"
                    aria-label={COVERAGES[side]}
                    title={COVERAGES[side]}
                    aria-pressed={coverage === side}
                    onClick={() => onChange(id, side)}
                    className="flex h-10 w-11 items-center justify-center rounded-[10px] text-muted transition-colors aria-pressed:bg-surface aria-pressed:text-accent-strong"
                  >
                    <CoverageIcon coverage={side} />
                  </button>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  </fieldset>
);
