import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";

interface PriceProps {
  amount: number;
  oldAmount?: number;
  className?: string;
}

export function Price({ amount, oldAmount, className }: PriceProps) {
  const isDiscounted = oldAmount !== undefined && oldAmount > amount;

  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2 font-semibold", className)}>
      <span>{formatPrice(amount)}</span>
      {isDiscounted ? (
        <>
          <s className="text-sm font-normal text-muted">
            <span className="sr-only">Старая цена: </span>
            {formatPrice(oldAmount)}
          </s>
          <span className="text-sm text-danger">
            −{Math.round((1 - amount / oldAmount) * 100)}%
          </span>
        </>
      ) : null}
    </span>
  );
}
