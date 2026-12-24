import { ChevronDown, MapPin } from "lucide-react";
import { lazy, Suspense, useState } from "react";

import { useAddress } from "~/data/queries";
import { cn } from "~/lib/cn";
import { usePreferences } from "~/stores/preferences";

// Dialog code is needed only after a tap, so it stays out of the first load.
const AddressSheet = lazy(() => import("~/shell/address-sheet"));

export function AddressButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);
  const address = useAddress(usePreferences((state) => state.addressId));

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setWasOpened(true);
          setOpen(true);
        }}
        className={cn("flex min-h-11 min-w-0 items-center gap-2 text-left", className)}
      >
        <MapPin aria-hidden="true" className="size-5 shrink-0 text-accent" />
        <span className="sr-only">Адрес доставки:</span>
        <span className="truncate font-medium">{address.data?.line ?? "Выберите адрес"}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted" />
      </button>
      {wasOpened ? (
        <Suspense fallback={null}>
          <AddressSheet open={open} onOpenChange={setOpen} />
        </Suspense>
      ) : null}
    </>
  );
}
