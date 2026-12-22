import { LuMinus, LuPlus } from "react-icons/lu";

interface IQuantityProps {
  name: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  isDecreaseDisabled?: boolean;
}

const buttonCn =
  "flex size-11 items-center justify-center rounded-control transition-colors enabled:hover:bg-subtle disabled:opacity-40";

export const Quantity = ({
  name,
  quantity,
  onDecrease,
  onIncrease,
  isDecreaseDisabled,
}: IQuantityProps) => (
  <div className="flex w-fit items-center rounded-control border border-control">
    <button
      type="button"
      aria-label={`Remove one ${name}`}
      disabled={isDecreaseDisabled}
      onClick={onDecrease}
      className={buttonCn}
    >
      <LuMinus aria-hidden size={20} strokeWidth={1.75} />
    </button>
    <span aria-live="polite" className="min-w-6 text-center font-medium">
      {quantity}
    </span>
    <button
      type="button"
      aria-label={`Add one ${name}`}
      onClick={onIncrease}
      className={buttonCn}
    >
      <LuPlus aria-hidden size={20} strokeWidth={1.75} />
    </button>
  </div>
);
