import { type ComponentProps, lazy, Suspense } from "react";

import type { ConfirmSheet as EagerConfirmSheet } from "~/components/sheet";

const LazyConfirmSheet = lazy(() =>
  import("~/components/sheet").then((module) => ({ default: module.ConfirmSheet })),
);

/** For screens where the dialog is rare: its code is loaded on first use. */
export function ConfirmSheet(props: ComponentProps<typeof EagerConfirmSheet>) {
  return (
    <Suspense fallback={null}>
      <LazyConfirmSheet {...props} />
    </Suspense>
  );
}
