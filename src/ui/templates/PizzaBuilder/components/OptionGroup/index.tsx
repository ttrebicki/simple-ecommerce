import { friendlyPrice } from "@/lib/helpers/friendlyPrice";
import { keysOf, PIZZA_CURRENCY } from "@/lib/pizza/config";

interface IOptionGroupProps<T extends string> {
  name: string;
  title: string;
  options: Record<T, { label: string; hint?: string; price: number }>;
  value: T;
  onChange: (value: T) => void;
  /** Shows full prices, for the size. Other groups only show what costs extra. */
  isBasePrice?: boolean;
}

export const OptionGroup = <T extends string>({
  name,
  title,
  options,
  value,
  onChange,
  isBasePrice,
}: IOptionGroupProps<T>) => (
  <fieldset className="flex min-w-0 flex-col">
    <legend className="mb-3 font-medium">{title}</legend>
    <div className="flex flex-wrap gap-2">
      {keysOf(options).map((id) => {
        const { label, hint, price } = options[id];
        const amount = { unit_amount: price, currency: PIZZA_CURRENCY };

        return (
          <label
            key={id}
            className="flex min-h-13 min-w-22 flex-1 cursor-pointer flex-col items-center justify-center rounded-control border border-control px-3 py-2 text-center transition-colors hover:bg-subtle has-checked:border-accent-strong has-checked:bg-accent-soft has-checked:text-accent-strong has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-strong"
          >
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            <span className="font-medium">{label}</span>
            {hint && <span className="text-sm tracking-normal">{hint}</span>}
            {price > 0 && (
              <span className="text-sm tracking-normal">
                {`${isBasePrice ? "" : "+"}${friendlyPrice(amount)}`}
              </span>
            )}
          </label>
        );
      })}
    </div>
  </fieldset>
);
